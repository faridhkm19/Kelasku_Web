const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const kasController = require('./kas.controller');

const router = express.Router();

router.post('/saldo-awal', authenticate, authorize('BENDAHARA'), kasController.saldoAwal);
router.get('/:bulan', kasController.ambilBulan);

module.exports = router;
