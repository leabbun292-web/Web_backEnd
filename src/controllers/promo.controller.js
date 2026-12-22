const promoModel = require('../models/promo.model');
const { sendSuccess } = require('../utils/apiResponse');

function getPromos(req, res) {
  const promos = promoModel.findAll(req.query.type);
  return sendSuccess(res, promos, 'Promotions retrieved');
}

module.exports = {
  getPromos,
};