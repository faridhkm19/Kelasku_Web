const { tambahMataKuliahSchema, updateMataKuliahSchema, ubahModaSchema } = require('./mataKuliah.schema');
const mataKuliahService = require('./mataKuliah.service');

async function daftar(req, res, next) {
  try {
    const data = await mataKuliahService.daftarMataKuliah();
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

async function tambah(req, res, next) {
  try {
    const data = tambahMataKuliahSchema.parse(req.body);
    const hasil = await mataKuliahService.tambahMataKuliah(data);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function ubah(req, res, next) {
  try {
    const data = updateMataKuliahSchema.parse(req.body);
    const hasil = await mataKuliahService.updateMataKuliah(Number(req.params.id), data);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function hapus(req, res, next) {
  try {
    await mataKuliahService.hapusMataKuliah(Number(req.params.id));
    res.status(200).json({ message: 'Mata kuliah berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}

async function ubahModa(req, res, next) {
  try {
    const { moda } = ubahModaSchema.parse(req.body);
    const hasil = await mataKuliahService.ubahModaMataKuliah(Number(req.params.id), moda, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

module.exports = { daftar, tambah, ubah, ubahModa, hapus };
