const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');
const { pastikanBolehKelolaMataKuliah } = require('../../lib/otorisasiMataKuliah');
const { deadlineSudahLewat } = require('../../lib/validasiDeadline');

async function daftarTugas({ matkul, kategori }) {
  const where = {};
  if (matkul) where.matkulId = Number(matkul);
  if (kategori) where.kategori = kategori;

  return prisma.tugas.findMany({
    where,
    include: { matkul: { select: { nama: true } } },
    orderBy: { deadline: 'asc' },
  });
}

async function tambahTugas(data, user) {
  await pastikanBolehKelolaMataKuliah(user, data.matkulId);

  // FR-24: tolak penyimpanan tugas baru jika deadline sudah lewat
  if (deadlineSudahLewat(data.deadline)) {
    throw new AppError('Deadline tidak boleh sudah lewat', 400);
  }

  return prisma.tugas.create({ data: { ...data, createdBy: user.id } });
}

async function ubahTugas(id, data, user) {
  const tugas = await prisma.tugas.findUnique({ where: { id } });
  if (!tugas) {
    throw new AppError('Tugas tidak ditemukan', 404);
  }
  await pastikanBolehKelolaMataKuliah(user, data.matkulId ?? tugas.matkulId);

  if (data.deadline && deadlineSudahLewat(data.deadline)) {
    throw new AppError('Deadline tidak boleh sudah lewat', 400);
  }

  return prisma.tugas.update({ where: { id }, data });
}

async function hapusTugas(id, user) {
  const tugas = await prisma.tugas.findUnique({ where: { id } });
  if (!tugas) {
    throw new AppError('Tugas tidak ditemukan', 404);
  }
  await pastikanBolehKelolaMataKuliah(user, tugas.matkulId);

  await prisma.tugas.delete({ where: { id } });
}

module.exports = { daftarTugas, tambahTugas, ubahTugas, hapusTugas };
