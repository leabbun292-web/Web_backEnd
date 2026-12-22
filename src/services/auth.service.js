const userModel = require('../models/user.model');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');

function buildAuthResponse(user) {
  const token = signToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  return { user, token };
}

function register({ fullName, email, phone = '', password }) {
  const existing = userModel.findByEmailWithPassword(email);
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = hashPassword(password);
  const user = userModel.create({
    fullName,
    email,
    phone,
    passwordHash,
    role: 'user',
  });

  return buildAuthResponse(user);
}

function login({ email, password }) {
  const record = userModel.findByEmailWithPassword(email);
  if (!record || !verifyPassword(password, record.password_hash)) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const user = userModel.formatPublicUser(record);
  return buildAuthResponse(user);
}

function getProfile(userId) {
  const user = userModel.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
}

function updateProfile(userId, payload) {
  const user = userModel.updateProfile(userId, payload);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};