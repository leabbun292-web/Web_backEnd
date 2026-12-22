const express = require('express');
const bookingController = require('../controllers/booking.controller');
const { authenticate, optionalAuth, requireRole } = require('../middleware/auth');
const { validateBookingPayload } = require('../middleware/validate');

const router = express.Router();

router.get('/my-bookings', authenticate, bookingController.getMyBookings);
router.get('/', authenticate, requireRole('admin'), bookingController.getBookings);
router.post('/', optionalAuth, validateBookingPayload, bookingController.createBooking);
router.get('/:code', bookingController.getBookingByCode);
router.patch('/:code/cancel', optionalAuth, bookingController.cancelBooking);

module.exports = router;