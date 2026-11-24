const express = require('express');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const materiController = require('./materi.controller');

const router = express.Router();

router.get('/', materiController.daftar);
router.post('/', authenticate, authorize('PJ', 'KETUA_KELAS'), materiController.tambah);
router.put('/:id', authenticate, authorize('PJ', 'KETUA_KELAS'), materiController.ubah);
router.delete('/:id', authenticate, authorize('PJ', 'KETUA_KELAS'), materiController.hapus);

module.exports = router;
