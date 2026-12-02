const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');
const { pastikanBolehKelolaMataKuliah } = require('../../lib/otorisasiMataKuliah');

function jamStringKeDate(jam) {
  return new Date(`1970-01-01T${jam}:00Z`);
}

function dateKeJamString(tanggal) {
  return tanggal.toISOString().slice(11, 16);
}

function formatMataKuliah(mk) {
  return {
    id: mk.id,
    kode: mk.kode,
    nama: mk.nama,
    sks: mk.sks,
    dosen: mk.dosen,
    pjId: mk.pjId,
    pjNama: mk.pj?.mahasiswa?.nama ?? null,
    hari: mk.hari,
    jamMulai: dateKeJamString(mk.jamMulai),
    jamSelesai: dateKeJamString(mk.jamSelesai),
    ruang: mk.ruang,
  };
}

function siapkanData(data) {
  const hasil = { ...data };
  if (hasil.jamMulai) hasil.jamMulai = jamStringKeDate(hasil.jamMulai);
  if (hasil.jamSelesai) hasil.jamSelesai = jamStringKeDate(hasil.jamSelesai);
  return hasil;
}

const SERTAKAN_PJ = { pj: { include: { mahasiswa: { select: { nama: true } } } } };

async function daftarMataKuliah() {
  const data = await prisma.mataKuliah.findMany({
    include: SERTAKAN_PJ,
    orderBy: { nama: 'asc' },
  });
  return data.map(formatMataKuliah);
}

async function tambahMataKuliah(data) {
  try {
    const mk = await prisma.mataKuliah.create({
      data: siapkanData(data),
      include: SERTAKAN_PJ,
    });
    return formatMataKuliah(mk);
  } catch (err) {
    if (err.code === 'P2002') {
      throw new AppError('Kode mata kuliah sudah dipakai', 409);
    }
    if (err.code === 'P2003') {
      throw new AppError('PJ yang dipilih tidak ditemukan', 400);
    }
    throw err;
  }
}

async function updateMataKuliah(id, data) {
  try {
    const mk = await prisma.mataKuliah.update({
      where: { id },
      data: siapkanData(data),
      include: SERTAKAN_PJ,
    });
    return formatMataKuliah(mk);
  } catch (err) {
    if (err.code === 'P2002') {
      throw new AppError('Kode mata kuliah sudah dipakai', 409);
    }
    if (err.code === 'P2003') {
      throw new AppError('PJ yang dipilih tidak ditemukan', 400);
    }
    if (err.code === 'P2025') {
      throw new AppError('Mata kuliah tidak ditemukan', 404);
    }
    throw err;
  }
}

async function hapusMataKuliah(id) {
  try {
    await prisma.mataKuliah.delete({ where: { id } });
  } catch (err) {
    if (err.code === 'P2025') {
      throw new AppError('Mata kuliah tidak ditemukan', 404);
    }
    if (err.code === 'P2003' || err.code === 'P2014') {
      throw new AppError(
        'Mata kuliah ini masih memiliki tugas, materi, atau kelompok terkait, tidak bisa dihapus',
        409
      );
    }
    throw err;
  }
}

// Perluasan akses sempit: Ketua Kelas atau PJ pemilik mata kuliah hanya boleh mengubah field moda
async function ubahModaMataKuliah(id, moda, user) {
  await pastikanBolehKelolaMataKuliah(user, id);
  try {
    return await prisma.mataKuliah.update({ where: { id }, data: { moda } });
  } catch (err) {
    if (err.code === 'P2025') {
      throw new AppError('Mata kuliah tidak ditemukan', 404);
    }
    throw err;
  }
}

module.exports = { daftarMataKuliah, tambahMataKuliah, updateMataKuliah, hapusMataKuliah, ubahModaMataKuliah };
