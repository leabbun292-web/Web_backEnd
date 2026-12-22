const userModel = require('../models/user.model');
const { verifyToken } = require('../utils/auth');
const { sendError } = require('../utils/apiResponse');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function authenticate(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return sendError(res, 'Authentication required. Please log in.', 401);
  }

  const payload = verifyToken(token);
  if (!payload || !payload.sub) {
    return sendError(res, 'Invalid or expired token. Please log in again.', 401);
  }

  const user = userModel.findById(payload.sub);
  if (!user) {
    return sendError(res, 'Account no longer exists.', 401);
  }

  req.user = user;
  return next();
}

function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.sub) {
      const user = userModel.findById(payload.sub);
      if (user) req.user = user;
    }
  }
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Forbidden: admin access required.', 403);
    }
    return next();
  };
}

module.exports = {
  authenticate,
  optionalAuth,
  requireRole,
};