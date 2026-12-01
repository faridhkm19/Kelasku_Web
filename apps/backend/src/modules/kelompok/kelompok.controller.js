const { spinSchema } = require('./kelompok.schema');
const kelompokService = require('./kelompok.service');

async function daftar(req, res, next) {
  try {
    const matkulId = Number(req.query.matkul);
    const hasil = await kelompokService.daftarKelompok(matkulId, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function spin(req, res, next) {
  try {
    const matkulId = Number(req.params.matkulId);
    const data = spinSchema.parse(req.body);
    const hasil = await kelompokService.spinKelompok(
      matkulId,
      data.jumlahKelompok,
      data.dikecualikan,
      req.user
    );
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function kunci(req, res, next) {
  try {
    const matkulId = Number(req.params.matkulId);
    await kelompokService.kunciKelompok(matkulId, req.user);
    res.status(200).json({ message: 'Hasil kelompok berhasil dikunci' });
  } catch (err) {
    next(err);
  }
}

async function bukaKunci(req, res, next) {
  try {
    const matkulId = Number(req.params.matkulId);
    await kelompokService.bukaKunciKelompok(matkulId, req.user);
    res.status(200).json({ message: 'Kunci hasil kelompok berhasil dibuka' });
  } catch (err) {
    next(err);
  }
}

module.exports = { daftar, spin, kunci, bukaKunci };
