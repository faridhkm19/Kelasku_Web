const {
  saldoAwalSchema,
  bayarSchema,
  transaksiSchema,
  batalTransaksiSchema,
} = require('./kas.schema');
const kasService = require('./kas.service');
const AppError = require('../../lib/AppError');

function validasiFormatBulan(bulan) {
  if (!/^\d{4}-\d{2}$/.test(bulan)) {
    throw new AppError('Format bulan harus YYYY-MM', 400);
  }
}

async function ambilBulan(req, res, next) {
  try {
    validasiFormatBulan(req.params.bulan);
    const hasil = await kasService.ambilKasBulan(req.params.bulan);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function saldoAwal(req, res, next) {
  try {
    const data = saldoAwalSchema.parse(req.body);
    const hasil = await kasService.catatSaldoAwal(data.nominal, req.user);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function bayar(req, res, next) {
  try {
    validasiFormatBulan(req.params.bulan);
    const data = bayarSchema.parse(req.body);
    const hasil = await kasService.catatPembayaran(
      req.params.bulan,
      data.mahasiswaId,
      data.buktiLink,
      req.user
    );
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function batalPembayaran(req, res, next) {
  try {
    const id = Number(req.params.id);
    const hasil = await kasService.batalkanPembayaran(id, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function tambahTransaksi(req, res, next) {
  try {
    validasiFormatBulan(req.params.bulan);
    const data = transaksiSchema.parse(req.body);
    const hasil = await kasService.tambahTransaksi(req.params.bulan, data, req.user);
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function batalTransaksi(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = batalTransaksiSchema.parse(req.body);
    const hasil = await kasService.batalkanTransaksi(id, data.alasan, req.user);
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  ambilBulan,
  saldoAwal,
  bayar,
  batalPembayaran,
  tambahTransaksi,
  batalTransaksi,
};
