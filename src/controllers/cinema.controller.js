const cinemaModel = require('../models/cinema.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getCinemas(req, res) {
  const cinemas = cinemaModel.findAll(req.query.search);
  return sendSuccess(res, cinemas, 'Cinema branches retrieved');
}

function getCinemaById(req, res) {
  const cinema = cinemaModel.findById(req.params.id);
  if (!cinema) {
    return sendError(res, 'Cinema branch not found', 404);
  }
  return sendSuccess(res, cinema, 'Cinema branch retrieved');
}

module.exports = {
  getCinemas,
  getCinemaById,
};