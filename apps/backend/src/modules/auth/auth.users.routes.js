const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const authController = require('./auth.controller');

const router = express.Router();

router.get('/', authenticate, authorize('KETUA_KELAS'), authController.daftarUsers);

router.put(
  '/:id/reset-password',
  authenticate,
  authorize('KETUA_KELAS'),
  authController.resetPasswordOlehKetuaKelas
);

module.exports = router;
