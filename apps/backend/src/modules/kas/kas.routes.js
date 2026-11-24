const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const kasController = require('./kas.controller');

const router = express.Router();

router.post('/saldo-awal', authenticate, authorize('BENDAHARA'), kasController.saldoAwal);
router.get('/:bulan', kasController.ambilBulan);
router.post('/:bulan/bayar', authenticate, authorize('BENDAHARA'), kasController.bayar);
router.put('/pembayaran/:id/batal', authenticate, authorize('BENDAHARA'), kasController.batalPembayaran);
router.post('/:bulan/transaksi', authenticate, authorize('BENDAHARA'), kasController.tambahTransaksi);
router.put('/transaksi/:id/batal', authenticate, authorize('BENDAHARA'), kasController.batalTransaksi);

module.exports = router;
