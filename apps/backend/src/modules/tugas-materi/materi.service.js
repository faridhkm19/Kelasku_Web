const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');
const { pastikanBolehKelolaMataKuliah } = require('../../lib/otorisasiMataKuliah');

async function daftarMateri({ matkul, jenis }) {
  const where = {};
  if (matkul) where.matkulId = Number(matkul);
  if (jenis) where.jenis = jenis;

  return prisma.materi.findMany({
    where,
    include: { matkul: { select: { nama: true } } },
    orderBy: { pertemuanKe: 'asc' },
  });
}

async function tambahMateri(data, user) {
  await pastikanBolehKelolaMataKuliah(user, data.matkulId);
  return prisma.materi.create({ data: { ...data, tanggal: new Date(data.tanggal) } });
}

async function ubahMateri(id, data, user) {
  const materi = await prisma.materi.findUnique({ where: { id } });
  if (!materi) {
    throw new AppError('Materi tidak ditemukan', 404);
  }
  await pastikanBolehKelolaMataKuliah(user, data.matkulId ?? materi.matkulId);

  const dataUpdate = { ...data };
  if (dataUpdate.tanggal) dataUpdate.tanggal = new Date(dataUpdate.tanggal);

  return prisma.materi.update({ where: { id }, data: dataUpdate });
}

async function hapusMateri(id, user) {
  const materi = await prisma.materi.findUnique({ where: { id } });
  if (!materi) {
    throw new AppError('Materi tidak ditemukan', 404);
  }
  await pastikanBolehKelolaMataKuliah(user, materi.matkulId);

  await prisma.materi.delete({ where: { id } });
}

module.exports = { daftarMateri, tambahMateri, ubahMateri, hapusMateri };
