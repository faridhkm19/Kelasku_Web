const { tambahMateriSchema, updateMateriSchema } = require('./materi.schema');
const materiService = require('./materi.service');

async function daftar(req, res, next) {
  try {
    const data = await materiService.daftarMateri(req.query);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

async function tambah(req, res, next) {
  try {
    const data = tambahMateriSchema.parse(req.body);
    const hasil = await materiService.tambahMateri(data, req.user);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function ubah(req, res, next) {
  try {
    const data = updateMateriSchema.parse(req.body);
    const hasil = await materiService.ubahMateri(Number(req.params.id), data, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function hapus(req, res, next) {
  try {
    await materiService.hapusMateri(Number(req.params.id), req.user);
    res.status(200).json({ message: 'Materi berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}

module.exports = { daftar, tambah, ubah, hapus };
