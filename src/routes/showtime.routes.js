const express = require('express');
const showtimeController = require('../controllers/showtime.controller');

const router = express.Router();

router.get('/', showtimeController.getShowtimes);
router.get('/seats', showtimeController.getSeats);

module.exports = router;