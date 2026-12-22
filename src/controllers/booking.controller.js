const bookingModel = require('../models/booking.model');
const bookingService = require('../services/booking.service');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function createBooking(req, res, next) {
  try {
    const booking = bookingService.createBooking(req.body, req.user || null);
    return sendSuccess(res, booking, 'Booking confirmed', 201);
  } catch (error) {
    return next(error);
  }
}

function getMyBookings(req, res) {
  const bookings = bookingModel.findAll({ userId: req.user.id });
  return sendSuccess(res, bookings, 'Your bookings retrieved');
}

function getBookings(req, res) {
  const bookings = bookingModel.findAll({
    phone: req.query.phone,
    movieId: req.query.movieId,
    cinemaId: req.query.cinemaId,
    status: req.query.status,
  });
  return sendSuccess(res, bookings, 'Bookings retrieved');
}

function getBookingByCode(req, res) {
  const booking = bookingModel.findByCodeOrId(req.params.code);
  if (!booking) {
    return sendError(res, 'Booking not found', 404);
  }
  return sendSuccess(res, booking, 'Booking retrieved');
}

function cancelBooking(req, res, next) {
  try {
    const phone = req.query.phone || (req.body && req.body.phone) || null;
    const booking = bookingService.cancelBooking(req.params.code, {
      user: req.user || null,
      phone,
    });
    return sendSuccess(res, booking, 'Booking cancelled and seats released');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getBookings,
  getBookingByCode,
  cancelBooking,
};