const showtimeModel = require('../models/showtime.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getShowtimes(req, res) {
  const showtimes = showtimeModel.findShowtimes({
    movieId: req.query.movieId,
    cinemaId: req.query.cinemaId,
    date: req.query.date,
    format: req.query.format,
  });
  return sendSuccess(res, showtimes, 'Showtimes retrieved');
}

function getSeats(req, res) {
  const { movieId, cinemaId, date, time, format = '2D' } = req.query;
  if (!movieId || !cinemaId || !date || !time) {
    return sendError(
      res,
      'Query parameters movieId, cinemaId, date, and time are required',
      400
    );
  }

  const seatMap = showtimeModel.getSeatMap({
    movieId,
    cinemaId,
    showDate: date,
    showTime: time,
    format,
  });
  return sendSuccess(res, seatMap, 'Seat map retrieved');
}

module.exports = {
  getShowtimes,
  getSeats,
};