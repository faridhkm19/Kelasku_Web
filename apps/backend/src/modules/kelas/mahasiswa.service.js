const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');

function pesanUniqueViolation(err) {
  const kolom = err.meta?.target?.[0];
  if (kolom === 'npm') return 'NPM sudah terdaftar';
  if (kolom === 'email') return 'Email sudah terdaftar';
  return 'Data sudah terdaftar';
}

async function daftarMahasiswa() {
  return prisma.mahasiswa.findMany({
    select: { id: true, npm: true, nama: true, aktif: true },
    orderBy: { nama: 'asc' },
  });
}

async function detailMahasiswa(id) {
  const mahasiswa = await prisma.mahasiswa.findUnique({ where: { id } });
  if (!mahasiswa) {
    throw new AppError('Mahasiswa tidak ditemukan', 404);
  }
  return mahasiswa;
}

async function tambahMahasiswa(data) {
  try {
    return await prisma.mahasiswa.create({ data: { ...data, aktif: true } });
  } catch (err) {
    if (err.code === 'P2002') {
      throw new AppError(pesanUniqueViolation(err), 409);
    }
    throw err;
  }
}

async function updateMahasiswa(id, data) {
  try {
    return await prisma.mahasiswa.update({ where: { id }, data });
  } catch (err) {
    if (err.code === 'P2002') {
      throw new AppError(pesanUniqueViolation(err), 409);
    }
    if (err.code === 'P2025') {
      throw new AppError('Mahasiswa tidak ditemukan', 404);
    }
    throw err;
  }
}

async function updateStatusMahasiswa(id, aktif) {
  try {
    return await prisma.mahasiswa.update({ where: { id }, data: { aktif } });
  } catch (err) {
    if (err.code === 'P2025') {
      throw new AppError('Mahasiswa tidak ditemukan', 404);
    }
    throw err;
  }
}

module.exports = {
  daftarMahasiswa,
  detailMahasiswa,
  tambahMahasiswa,
  updateMahasiswa,
  updateStatusMahasiswa,
};
