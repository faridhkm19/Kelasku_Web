const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tugasController = require('./tugas.controller');

const router = express.Router();

router.get('/', tugasController.daftar);
router.post('/', authenticate, authorize('PJ', 'KETUA_KELAS'), tugasController.tambah);
router.put('/:id', authenticate, authorize('PJ', 'KETUA_KELAS'), tugasController.ubah);
router.delete('/:id', authenticate, authorize('PJ', 'KETUA_KELAS'), tugasController.hapus);

module.exports = router;
