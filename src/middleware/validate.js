const { sendError } = require('../utils/apiResponse');

function requireFields(fields) {
  return (req, res, next) => {
    const body = req.body || {};
    const missing = fields.filter((field) => {
      const value = body[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return sendError(
        res,
        `Missing required field(s): ${missing.join(', ')}`,
        400,
        missing.map((field) => ({ field, message: `${field} is required` }))
      );
    }
    return next();
  };
}

function validateBookingPayload(req, res, next) {
  const {
    movieId,
    cinemaId,
    showDate,
    showTime,
    seats,
    customerName,
    customerPhone,
  } = req.body || {};
  const errors = [];

  if (!movieId || Number.isNaN(Number(movieId))) errors.push('Valid movieId is required');
  if (!cinemaId || Number.isNaN(Number(cinemaId))) errors.push('Valid cinemaId is required');
  if (!showDate || !/^\d{4}-\d{2}-\d{2}$/.test(showDate)) {
    errors.push('showDate must be in YYYY-MM-DD format');
  }
  if (!showTime || String(showTime).trim() === '') errors.push('showTime is required');
  if (!Array.isArray(seats) || seats.length === 0) {
    errors.push('seats must be a non-empty array of seat codes (e.g. ["C3", "C4"])');
  }
  if (!customerName || String(customerName).trim().length < 2) {
    errors.push('customerName must be at least 2 characters');
  }
  if (!customerPhone || String(customerPhone).trim().length < 6) {
    errors.push('Valid customerPhone is required');
  }

  if (errors.length > 0) {
    return sendError(res, 'Validation failed', 400, errors);
  }
  return next();
}

function validateContactPayload(req, res, next) {
  const { name, email, message } = req.body || {};
  const errors = [];

  if (!name || String(name).trim().length < 2) errors.push('name must be at least 2 characters');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    errors.push('Valid email address is required');
  }
  if (!message || String(message).trim().length < 5) {
    errors.push('message must be at least 5 characters');
  }

  if (errors.length > 0) {
    return sendError(res, 'Validation failed', 400, errors);
  }
  return next();
}

function validateRegisterPayload(req, res, next) {
  const { fullName, email, password } = req.body || {};
  const errors = [];

  if (!fullName || String(fullName).trim().length < 2) {
    errors.push('fullName must be at least 2 characters');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    errors.push('Valid email address is required');
  }
  if (!password || String(password).length < 6) {
    errors.push('password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return sendError(res, 'Validation failed', 400, errors);
  }
  return next();
}

function validateLoginPayload(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    errors.push('Valid email address is required');
  }
  if (!password || String(password).trim() === '') {
    errors.push('password is required');
  }

  if (errors.length > 0) {
    return sendError(res, 'Validation failed', 400, errors);
  }
  return next();
}

module.exports = {
  requireFields,
  validateBookingPayload,
  validateContactPayload,
  validateRegisterPayload,
  validateLoginPayload,
};