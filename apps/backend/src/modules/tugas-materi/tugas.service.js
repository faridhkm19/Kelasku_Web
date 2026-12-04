const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');
const { pastikanBolehKelolaMataKuliah } = require('../../lib/otorisasiMataKuliah');
const { deadlineSudahLewat } = require('../../lib/validasiDeadline');
const { kirimKeSemuaSubscription } = require('../push-notifikasi/push.service');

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

  const tugasBaru = await prisma.tugas.create({ data: { ...data, createdBy: user.id } });

  try {
    await kirimKeSemuaSubscription({
      title: 'Tugas Baru',
      body: `${tugasBaru.judul} (${tugasBaru.kategori === 'UJIAN' ? 'Ujian' : 'Tugas'})`,
      url: '/tugas-materi',
    });
  } catch {
    // Kegagalan pengiriman push tidak boleh menggagalkan pembuatan tugas,
    // sesuai Keputusan Bagian 3 poin 5 pada Panduan_Tambahan_Notifikasi_Push.md
  }

  return tugasBaru;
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
