const { db } = require('../config/database');
const userModel = require('../models/user.model');
const bookingModel = require('../models/booking.model');
const contactModel = require('../models/contact.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getStats(_req, res) {
  const nowShowingMovies = db
    .prepare("SELECT COUNT(*) AS count FROM movies WHERE status = 'now_showing'")
    .get().count;
  const upcomingMovies = db
    .prepare("SELECT COUNT(*) AS count FROM movies WHERE status = 'upcoming'")
    .get().count;
  const cinemas = db.prepare('SELECT COUNT(*) AS count FROM cinemas').get().count;
  const users = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const confirmedBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'confirmed'")
    .get().count;
  const cancelledBookings = db
    .prepare("SELECT COUNT(*) AS count FROM bookings WHERE status = 'cancelled'")
    .get().count;
  const totalRevenue = db
    .prepare(
      "SELECT COALESCE(SUM(total_amount), 0) AS total FROM bookings WHERE status = 'confirmed'"
    )
    .get().total;
  const unreadContacts = db
    .prepare("SELECT COUNT(*) AS count FROM contacts WHERE status = 'new'")
    .get().count;
  const fnbItems = db.prepare('SELECT COUNT(*) AS count FROM fnb_items').get().count;

  return sendSuccess(
    res,
    {
      movies: {
        nowShowing: nowShowingMovies,
        upcoming: upcomingMovies,
        total: nowShowingMovies + upcomingMovies,
      },
      cinemas,
      fnbItems,
      users,
      bookings: {
        confirmed: confirmedBookings,
        cancelled: cancelledBookings,
        total: confirmedBookings + cancelledBookings,
      },
      totalRevenue: Math.round((Number(totalRevenue) + Number.EPSILON) * 100) / 100,
      unreadContacts,
    },
    'Admin dashboard stats retrieved'
  );
}

function getUsers(_req, res) {
  return sendSuccess(res, userModel.findAll(), 'Users retrieved');
}

function getAllBookings(req, res) {
  const bookings = bookingModel.findAll({
    phone: req.query.phone,
    movieId: req.query.movieId,
    cinemaId: req.query.cinemaId,
    status: req.query.status,
  });
  return sendSuccess(res, bookings, 'All bookings retrieved');
}

function getAllContacts(_req, res) {
  return sendSuccess(res, contactModel.findAll(), 'Contact messages retrieved');
}

function updateContactStatus(req, res, next) {
  try {
    const updated = contactModel.updateStatus(req.params.id, req.body.status);
    if (!updated) {
      return sendError(res, 'Contact message not found', 404);
    }
    return sendSuccess(res, updated, 'Contact status updated');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getStats,
  getUsers,
  getAllBookings,
  getAllContacts,
  updateContactStatus,
};