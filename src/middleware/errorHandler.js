const { sendError } = require('../utils/apiResponse');
const env = require('../config/env');

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  return sendError(res, message, statusCode, err.errors);
}

module.exports = errorHandler;