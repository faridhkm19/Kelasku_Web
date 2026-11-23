const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const mahasiswaController = require('./mahasiswa.controller');

const router = express.Router();

router.get('/', mahasiswaController.daftar);
router.get('/:id', authenticate, authorize('KETUA_KELAS'), mahasiswaController.detail);
router.post('/', authenticate, authorize('KETUA_KELAS'), mahasiswaController.tambah);
router.put('/:id', authenticate, authorize('KETUA_KELAS'), mahasiswaController.ubah);
router.put('/:id/status', authenticate, authorize('KETUA_KELAS'), mahasiswaController.ubahStatus);

module.exports = router;
