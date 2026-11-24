const { tambahTugasSchema, updateTugasSchema } = require('./tugas.schema');
const tugasService = require('./tugas.service');

async function daftar(req, res, next) {
  try {
    const data = await tugasService.daftarTugas(req.query);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

async function tambah(req, res, next) {
  try {
    const data = tambahTugasSchema.parse(req.body);
    const hasil = await tugasService.tambahTugas(data, req.user);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function ubah(req, res, next) {
  try {
    const data = updateTugasSchema.parse(req.body);
    const hasil = await tugasService.ubahTugas(Number(req.params.id), data, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function hapus(req, res, next) {
  try {
    await tugasService.hapusTugas(Number(req.params.id), req.user);
    res.status(200).json({ message: 'Tugas berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}

module.exports = { daftar, tambah, ubah, hapus };
