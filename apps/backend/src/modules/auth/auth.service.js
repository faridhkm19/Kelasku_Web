const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');

const BATAS_GAGAL_LOGIN = 5;
const DURASI_KUNCI_MS = 15 * 60 * 1000;

async function login(npm, password) {
  const user = await prisma.user.findUnique({
    where: { username: npm },
    include: { roles: true },
  });

  // FR-3: pesan generik, tidak menyebut NPM atau password yang keliru
  if (!user) {
    throw new AppError('NPM atau password salah', 401);
  }

  const sekarang = new Date();
  let gagalLogin = user.gagalLogin;

  if (user.terkunciSampai && user.terkunciSampai > sekarang) {
    throw new AppError(
      'Akun sedang terkunci sementara akibat percobaan masuk gagal berulang, coba lagi beberapa saat lagi',
      423
    );
  }
  if (user.terkunciSampai && user.terkunciSampai <= sekarang) {
    gagalLogin = 0;
  }

  const cocok = await bcrypt.compare(password, user.passwordHash);

  if (!cocok) {
    const gagalBaru = gagalLogin + 1;
    const dataUpdate = { gagalLogin: gagalBaru };
    if (gagalBaru >= BATAS_GAGAL_LOGIN) {
      dataUpdate.terkunciSampai = new Date(sekarang.getTime() + DURASI_KUNCI_MS);
    }
    await prisma.user.update({ where: { id: user.id }, data: dataUpdate });
    throw new AppError('NPM atau password salah', 401);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { gagalLogin: 0, terkunciSampai: null },
  });

  const roles = user.roles.map((r) => r.role);
  const token = jwt.sign({ id: user.id, roles }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  });

  return { token, roles, harusGantiPassword: user.harusGantiPassword };
}

async function gantiPasswordSendiri(userId, passwordLama, passwordBaru) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Akun tidak ditemukan', 404);
  }

  const cocok = await bcrypt.compare(passwordLama, user.passwordHash);
  if (!cocok) {
    throw new AppError('Password lama salah', 401);
  }

  const passwordHash = await bcrypt.hash(passwordBaru, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, harusGantiPassword: false },
  });

  return { message: 'Password berhasil diubah' };
}

async function resetPasswordOlehKetuaKelas(targetUserId, passwordBaru) {
  const user = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!user) {
    throw new AppError('Akun tidak ditemukan', 404);
  }

  const passwordHash = await bcrypt.hash(passwordBaru, 10);
  await prisma.user.update({
    where: { id: targetUserId },
    data: {
      passwordHash,
      harusGantiPassword: true,
      gagalLogin: 0,
      terkunciSampai: null,
    },
  });

  return {
    message: 'Password berhasil direset, pengguna wajib menggantinya saat login berikutnya',
  };
}

async function daftarUsers() {
  const users = await prisma.user.findMany({
    include: {
      mahasiswa: { select: { nama: true } },
      roles: true,
    },
    orderBy: { mahasiswa: { nama: 'asc' } },
  });

  return users.map((u) => ({
    id: u.id,
    nama: u.mahasiswa.nama,
    roles: u.roles.map((r) => r.role),
  }));
}

module.exports = { login, gantiPasswordSendiri, resetPasswordOlehKetuaKelas, daftarUsers };
