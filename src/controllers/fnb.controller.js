const fnbModel = require('../models/fnb.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getFnbItems(req, res) {
  const bestSeller =
    req.query.bestSeller !== undefined ? req.query.bestSeller === 'true' : undefined;
  const items = fnbModel.findAll({
    category: req.query.category,
    bestSeller,
  });
  return sendSuccess(res, items, 'F&B menu retrieved');
}

function getFnbById(req, res) {
  const item = fnbModel.findById(req.params.id);
  if (!item) {
    return sendError(res, 'F&B item not found', 404);
  }
  return sendSuccess(res, item, 'F&B item retrieved');
}

module.exports = {
  getFnbItems,
  getFnbById,
};