const ticketModel = require('../models/ticket.model');
const pricingService = require('../services/pricing.service');
const { sendSuccess } = require('../utils/apiResponse');

function getTicketTypes(_req, res) {
  return sendSuccess(
    res,
    {
      ticketTypes: ticketModel.findAllTypes(),
      formatSurcharges: ticketModel.findAllFormatSurcharges(),
    },
    'Ticket pricing data retrieved'
  );
}

function calculate(req, res, next) {
  try {
    const source = req.method === 'POST' ? req.body || {} : req.query;
    const result = pricingService.calculatePrice({
      ticketTypeCode: source.ticketType || source.ticketTypeCode,
      format: source.format || source.screenFormat || '2D',
      date: source.date || source.showDate,
      dayType: source.dayType,
      quantity: source.quantity,
      fnbItemId: source.fnbItemId || source.fnbComboId,
      fnbQuantity: source.fnbQuantity,
    });
    return sendSuccess(res, result, 'Price calculated');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTicketTypes,
  calculate,
};