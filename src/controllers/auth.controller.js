const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');

function register(req, res, next) {
  try {
    const result = authService.register(req.body);
    return sendSuccess(res, result, 'Account registered successfully', 201);
  } catch (error) {
    return next(error);
  }
}

function login(req, res, next) {
  try {
    const result = authService.login(req.body);
    return sendSuccess(res, result, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

function me(req, res, next) {
  try {
    const user = authService.getProfile(req.user.id);
    return sendSuccess(res, user, 'Profile retrieved');
  } catch (error) {
    return next(error);
  }
}

function updateProfile(req, res, next) {
  try {
    const user = authService.updateProfile(req.user.id, {
      fullName: req.body.fullName,
      phone: req.body.phone,
    });
    return sendSuccess(res, user, 'Profile updated');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  me,
  updateProfile,
};