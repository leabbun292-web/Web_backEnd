const express = require('express');
const ticketController = require('../controllers/ticket.controller');

const router = express.Router();

router.get('/types', ticketController.getTicketTypes);
router.get('/calculate', ticketController.calculate);
router.post('/calculate', ticketController.calculate);

module.exports = router;