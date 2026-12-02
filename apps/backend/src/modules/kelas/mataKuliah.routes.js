const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const mataKuliahController = require('./mataKuliah.controller');

const router = express.Router();

router.get('/', mataKuliahController.daftar);
router.post('/', authenticate, authorize('KETUA_KELAS'), mataKuliahController.tambah);
router.put('/:id', authenticate, authorize('KETUA_KELAS'), mataKuliahController.ubah);
router.put('/:id/moda', authenticate, authorize('PJ', 'KETUA_KELAS'), mataKuliahController.ubahModa);
router.delete('/:id', authenticate, authorize('KETUA_KELAS'), mataKuliahController.hapus);

module.exports = router;
