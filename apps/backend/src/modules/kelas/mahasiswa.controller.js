const {
  tambahMahasiswaSchema,
  updateMahasiswaSchema,
  statusMahasiswaSchema,
} = require('./mahasiswa.schema');
const mahasiswaService = require('./mahasiswa.service');

async function daftar(req, res, next) {
  try {
    const data = await mahasiswaService.daftarMahasiswa();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    const data = await mahasiswaService.detailMahasiswa(Number(req.params.id));
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

async function tambah(req, res, next) {
  try {
    const data = tambahMahasiswaSchema.parse(req.body);
    const hasil = await mahasiswaService.tambahMahasiswa(data);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function ubah(req, res, next) {
  try {
    const data = updateMahasiswaSchema.parse(req.body);
    const hasil = await mahasiswaService.updateMahasiswa(Number(req.params.id), data);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function ubahStatus(req, res, next) {
  try {
    const data = statusMahasiswaSchema.parse(req.body);
    const hasil = await mahasiswaService.updateStatusMahasiswa(Number(req.params.id), data.aktif);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

module.exports = { daftar, detail, tambah, ubah, ubahStatus };
