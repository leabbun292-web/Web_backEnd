const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

// Every route under /api/admin requires an authenticated admin user.
router.use(authenticate, requireRole('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.get('/bookings', adminController.getAllBookings);
router.get('/contacts', adminController.getAllContacts);
router.patch('/contacts/:id', requireFields(['status']), adminController.updateContactStatus);

module.exports = router;