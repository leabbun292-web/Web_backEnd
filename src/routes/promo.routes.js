const express = require('express');
const promoController = require('../controllers/promo.controller');

const router = express.Router();

router.get('/', promoController.getPromos);

module.exports = router;