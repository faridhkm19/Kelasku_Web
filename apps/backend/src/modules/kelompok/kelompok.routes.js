const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authenticateOpsional = require('../../middleware/authenticateOpsional');
const authorize = require('../../middleware/authorize');
const kelompokController = require('./kelompok.controller');

const router = express.Router();

router.get('/', authenticateOpsional, kelompokController.daftar);
router.post(
  '/:matkulId/spin',
  authenticate,
  authorize('PJ', 'KETUA_KELAS'),
  kelompokController.spin
);
router.post(
  '/:matkulId/kunci',
  authenticate,
  authorize('PJ', 'KETUA_KELAS'),
  kelompokController.kunci
);
router.post(
  '/:matkulId/buka-kunci',
  authenticate,
  authorize('PJ', 'KETUA_KELAS'),
  kelompokController.bukaKunci
);

module.exports = router;
