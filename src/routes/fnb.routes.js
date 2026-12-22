const express = require('express');
const fnbController = require('../controllers/fnb.controller');

const router = express.Router();

router.get('/', fnbController.getFnbItems);
router.get('/:id', fnbController.getFnbById);

module.exports = router;