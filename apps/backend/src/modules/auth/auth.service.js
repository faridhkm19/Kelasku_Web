const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');

const BATAS_GAGAL_LOGIN = 5;
const DURASI_KUNCI_AWAL_MENIT = 5;
const TAMBAHAN_KUNCI_MENIT = 5;
const MAKS_DURASI_KUNCI_MENIT = 60;
const SATU_MENIT_MS = 60 * 1000;
const BATAS_HITUNGAN_GAGAL = 1000;

// FR-4: blokir 5 menit setelah 5x gagal, lalu +5 menit setiap gagal berikutnya (maks 60 menit)
function hitungDurasiKunciMs(jumlahGagal) {
  if (jumlahGagal < BATAS_GAGAL_LOGIN) return 0;
  const langkah = jumlahGagal - BATAS_GAGAL_LOGIN;
  const menit = Math.min(
    DURASI_KUNCI_AWAL_MENIT + langkah * TAMBAHAN_KUNCI_MENIT,
    MAKS_DURASI_KUNCI_MENIT
  );
  return menit * SATU_MENIT_MS;
}

function formatSisaWaktuKunci(terkunciSampai, sekarang) {
  const sisaMs = terkunciSampai.getTime() - sekarang.getTime();
  const sisaMenit = Math.max(1, Math.ceil(sisaMs / SATU_MENIT_MS));
  return `${sisaMenit} menit`;
}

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

  // Opsi A: saat masih terkunci, tolak 423 dengan sisa waktu tanpa menambah durasi blokir
  if (user.terkunciSampai && user.terkunciSampai > sekarang) {
    const sisa = formatSisaWaktuKunci(user.terkunciSampai, sekarang);
    throw new AppError(
      `Akun sedang terkunci sementara akibat percobaan masuk gagal berulang. Coba lagi dalam ${sisa}.`,
      423
    );
  }

  const cocok = await bcrypt.compare(password, user.passwordHash);

  if (!cocok) {
    // Hitungan gagal dipertahankan setelah masa kunci berakhir dan baru direset saat login berhasil
    const gagalBaru = Math.min(user.gagalLogin + 1, BATAS_HITUNGAN_GAGAL);
    const durasiKunciMs = hitungDurasiKunciMs(gagalBaru);
    const dataUpdate = { gagalLogin: gagalBaru };
    if (durasiKunciMs > 0) {
      dataUpdate.terkunciSampai = new Date(sekarang.getTime() + durasiKunciMs);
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

module.exports = {
  login,
  gantiPasswordSendiri,
  resetPasswordOlehKetuaKelas,
  daftarUsers,
  hitungDurasiKunciMs,
};
