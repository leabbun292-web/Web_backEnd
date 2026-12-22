const express = require('express');
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
const movieRoutes = require('./movie.routes');
const cinemaRoutes = require('./cinema.routes');
const showtimeRoutes = require('./showtime.routes');
const ticketRoutes = require('./ticket.routes');
const fnbRoutes = require('./fnb.routes');
const bookingRoutes = require('./booking.routes');
const favoriteRoutes = require('./favorite.routes');
const promoRoutes = require('./promo.routes');
const contactRoutes = require('./contact.routes');
const { sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'healthy', timestamp: new Date().toISOString() }, 'Relax Cinema API is running');
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/movies', movieRoutes);
router.use('/cinemas', cinemaRoutes);
router.use('/showtimes', showtimeRoutes);
router.use('/tickets', ticketRoutes);
router.use('/fnb', fnbRoutes);
router.use('/bookings', bookingRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/promos', promoRoutes);
router.use('/contact', contactRoutes);

module.exports = router;