const ticketModel = require('../models/ticket.model');
const fnbModel = require('../models/fnb.model');

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/**
 * Determines day type ('weekday' Mon-Thu vs 'weekend' Fri-Sun) and Wednesday promo status.
 */
function resolveDayInfo(dateStr, explicitDayType) {
  if (dateStr) {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      const dayOfWeek = parsed.getDay(); // 0=Sun, 1=Mon, ..., 3=Wed, 5=Fri, 6=Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
      const isWednesday = dayOfWeek === 3;
      return {
        dayType: isWeekend ? 'weekend' : 'weekday',
        periodLabel: isWeekend
          ? 'Weekend & Holiday Price (Fri - Sun)'
          : 'Weekday Price (Mon - Thu)',
        isWednesday,
      };
    }
  }

  const normalized = String(explicitDayType || 'weekday').toLowerCase();
  const isWeekend = normalized === 'weekend' || normalized === 'holiday';
  return {
    dayType: isWeekend ? 'weekend' : 'weekday',
    periodLabel: isWeekend
      ? 'Weekend & Holiday Price (Fri - Sun)'
      : 'Weekday Price (Mon - Thu)',
    isWednesday: false,
  };
}

function calculateSingleTicket({ ticketType, formatSurcharge, dayType, isWednesday }) {
  const weekendExtra = dayType === 'weekend' ? ticketType.weekendSurcharge : 0;
  const formatExtra = formatSurcharge.surchargePerPerson * ticketType.personCount;
  const unitPrice = roundMoney(ticketType.basePrice + weekendExtra + formatExtra);

  return {
    code: ticketType.code,
    name: ticketType.name,
    ageRange: ticketType.ageRange,
    personCount: ticketType.personCount,
    format: formatSurcharge.format,
    basePrice: ticketType.basePrice,
    weekendSurcharge: weekendExtra,
    formatSurcharge: roundMoney(formatExtra),
    unitPrice,
    wednesdayPromoAvailable: Boolean(isWednesday),
  };
}

function calculatePrice({
  ticketTypeCode,
  format = '2D',
  date,
  dayType: explicitDayType,
  quantity = 1,
  fnbItemId,
  fnbQuantity = 1,
} = {}) {
  const formatSurcharge = ticketModel.findFormatSurcharge(format);
  if (!formatSurcharge) {
    const err = new Error(`Unsupported screen format: ${format}`);
    err.statusCode = 400;
    throw err;
  }

  const dayInfo = resolveDayInfo(date, explicitDayType);

  // If no ticketTypeCode is specified, return the full 4-tier matrix (used by ticket.html).
  if (!ticketTypeCode) {
    const allTypes = ticketModel.findAllTypes();
    const prices = allTypes.map((ticketType) =>
      calculateSingleTicket({
        ticketType,
        formatSurcharge,
        dayType: dayInfo.dayType,
        isWednesday: dayInfo.isWednesday,
      })
    );
    return {
      format: formatSurcharge.format,
      formatLabel: formatSurcharge.label,
      ...dayInfo,
      prices,
    };
  }

  const ticketType = ticketModel.findTypeByCode(ticketTypeCode);
  if (!ticketType) {
    const err = new Error(`Invalid ticket type: ${ticketTypeCode}`);
    err.statusCode = 400;
    throw err;
  }

  const safeQty = Math.max(1, Number(quantity) || 1);
  const ticket = calculateSingleTicket({
    ticketType,
    formatSurcharge,
    dayType: dayInfo.dayType,
    isWednesday: dayInfo.isWednesday,
  });

  const ticketsSubtotal = roundMoney(ticket.unitPrice * safeQty);

  // Apply Wednesday Buy 1 Get 1 discount when 2+ ticket bundles are purchased.
  let discountAmount = 0;
  let promoApplied = null;
  if (dayInfo.isWednesday && safeQty >= 2) {
    const freeCount = Math.floor(safeQty / 2);
    discountAmount = roundMoney(freeCount * ticket.unitPrice);
    promoApplied = 'Every Wednesday Buy 1 Get 1';
  }

  let fnbItem = null;
  let comboPrice = 0;
  const safeFnbQty = fnbItemId ? Math.max(1, Number(fnbQuantity) || 1) : 0;
  if (fnbItemId) {
    fnbItem = fnbModel.findById(fnbItemId);
    if (!fnbItem) {
      const err = new Error(`F&B item not found: ${fnbItemId}`);
      err.statusCode = 404;
      throw err;
    }
    comboPrice = roundMoney(fnbItem.price * safeFnbQty);
  }

  const totalAmount = roundMoney(ticketsSubtotal + comboPrice - discountAmount);

  return {
    ticket,
    quantity: safeQty,
    ...dayInfo,
    promoApplied,
    fnbItem,
    fnbQuantity: safeFnbQty,
    ticketsSubtotal,
    comboPrice,
    discountAmount,
    totalAmount,
  };
}

module.exports = {
  roundMoney,
  resolveDayInfo,
  calculatePrice,
};