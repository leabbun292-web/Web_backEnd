const express = require('express');
const contactController = require('../controllers/contact.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateContactPayload } = require('../middleware/validate');

const router = express.Router();

router.post('/', validateContactPayload, contactController.submitContact);
router.get('/', authenticate, requireRole('admin'), contactController.getContacts);

module.exports = router;