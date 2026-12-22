const contactModel = require('../models/contact.model');
const { sendSuccess } = require('../utils/apiResponse');

function submitContact(req, res) {
  const contact = contactModel.create(req.body);
  return sendSuccess(res, contact, 'Your message has been sent successfully', 201);
}

function getContacts(_req, res) {
  const contacts = contactModel.findAll();
  return sendSuccess(res, contacts, 'Contact messages retrieved');
}

module.exports = {
  submitContact,
  getContacts,
};