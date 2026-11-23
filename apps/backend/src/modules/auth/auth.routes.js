const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authController = require('./auth.controller');

const router = express.Router();

router.post('/login', authController.login);
router.post('/ganti-password', authenticate, authController.gantiPasswordSendiri);

module.exports = router;
