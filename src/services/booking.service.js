const { runTransaction } = require('../config/database');
const movieModel = require('../models/movie.model');
const cinemaModel = require('../models/cinema.model');
const showtimeModel = require('../models/showtime.model');
const ticketModel = require('../models/ticket.model');
const bookingModel = require('../models/booking.model');
const { calculatePrice } = require('./pricing.service');
const { generateBookingCode } = require('../utils/bookingCode');

function createBooking(payload, user = null) {
  const {
    movieId,
    cinemaId,
    showDate,
    showTime,
    screenFormat = '2D',
    ticketTypeCode = 'adult',
    seats,
    fnbItemId,
    fnbQuantity = 1,
    customerName,
    customerPhone,
  } = payload;

  const movie = movieModel.findById(movieId);
  if (!movie) {
    const err = new Error('Movie not found');
    err.statusCode = 404;
    throw err;
  }

  const cinema = cinemaModel.findById(cinemaId);
  if (!cinema) {
    const err = new Error('Cinema branch not found');
    err.statusCode = 404;
    throw err;
  }

  const ticketType = ticketModel.findTypeByCode(ticketTypeCode);
  if (!ticketType) {
    const err = new Error(`Invalid ticket type: ${ticketTypeCode}`);
    err.statusCode = 400;
    throw err;
  }

  if (!Array.isArray(seats) || seats.length === 0) {
    const err = new Error('Please select at least one seat');
    err.statusCode = 400;
    throw err;
  }

  const normalizedSeats = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];
  const invalidSeats = normalizedSeats.filter((s) => !showtimeModel.isValidSeatCode(s));
  if (invalidSeats.length > 0) {
    const err = new Error(`Invalid seat code(s): ${invalidSeats.join(', ')}. Valid range is A1–F8.`);
    err.statusCode = 400;
    throw err;
  }

  // Number of ticket bundles needed to cover the selected seats.
  const bundleCount = Math.ceil(normalizedSeats.length / ticketType.personCount);
  const pricing = calculatePrice({
    ticketTypeCode: ticketType.code,
    format: screenFormat,
    date: showDate,
    quantity: bundleCount,
    fnbItemId: fnbItemId || undefined,
    fnbQuantity: fnbItemId ? fnbQuantity : 0,
  });

  const normalizedFormat = screenFormat.toUpperCase();
  const showtime = showtimeModel.findShowtimeByDetails({
    movieId: movie.id,
    cinemaId: cinema.id,
    showDate,
    showTime,
    format: normalizedFormat,
  });

  return runTransaction(() => {
    const occupied = new Set(
      showtimeModel.getOccupiedSeatCodes({
        movieId: movie.id,
        cinemaId: cinema.id,
        showDate,
        showTime,
        format: normalizedFormat,
      })
    );
    const conflicts = normalizedSeats.filter((s) => occupied.has(s));
    if (conflicts.length > 0) {
      const err = new Error(`Seat(s) already booked: ${conflicts.join(', ')}`);
      err.statusCode = 409;
      throw err;
    }

    const bookingCode = generateBookingCode(showDate);
    return bookingModel.create({
      bookingCode,
      userId: user ? user.id : null,
      movieId: movie.id,
      cinemaId: cinema.id,
      showtimeId: showtime ? showtime.id : null,
      showDate,
      showTime,
      screenFormat: normalizedFormat,
      ticketTypeCode: ticketType.code,
      dayType: pricing.dayType,
      seats: normalizedSeats,
      fnbItemId: pricing.fnbItem ? pricing.fnbItem.id : null,
      fnbQuantity: pricing.fnbQuantity,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      ticketsSubtotal: pricing.ticketsSubtotal,
      comboPrice: pricing.comboPrice,
      discountAmount: pricing.discountAmount,
      totalAmount: pricing.totalAmount,
    });
  });
}

function cancelBooking(codeOrId, { user = null, phone = null } = {}) {
  return runTransaction(() => {
    const existing = bookingModel.findByCodeOrId(codeOrId);
    if (!existing) {
      const err = new Error('Booking not found');
      err.statusCode = 404;
      throw err;
    }
    const isAdmin = user && user.role === 'admin';
    const isOwner = user && existing.userId && existing.userId === user.id;
    const isPhoneMatch = phone && String(phone).trim() === existing.customerPhone;
    if (!isAdmin && !isOwner && !isPhoneMatch) {
      const err = new Error('Not authorized to cancel this booking. Log in as owner/admin or provide matching phone.');
      err.statusCode = 403;
      throw err;
    }
    if (existing.status === 'cancelled') {
      const err = new Error('Booking is already cancelled');
      err.statusCode = 400;
      throw err;
    }
    return bookingModel.cancel(existing.id);
  });
}

module.exports = {
  createBooking,
  cancelBooking,
};