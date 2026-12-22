const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { validateRegisterPayload, validateLoginPayload } = require('../middleware/validate');

const router = express.Router();

router.post('/register', validateRegisterPayload, authController.register);
router.post('/login', validateLoginPayload, authController.login);
router.get('/me', authenticate, authController.me);
router.put('/me', authenticate, authController.updateProfile);

module.exports = router;