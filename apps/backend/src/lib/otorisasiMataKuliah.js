const prisma = require('./prisma');
const AppError = require('./AppError');

async function pastikanBolehKelolaMataKuliah(user, matkulId) {
  if (user.roles.includes('KETUA_KELAS')) {
    return;
  }
  if (!user.roles.includes('PJ')) {
    throw new AppError('Anda tidak memiliki akses untuk mengelola mata kuliah ini', 403);
  }
  const matkul = await prisma.mataKuliah.findUnique({ where: { id: matkulId } });
  if (!matkul) {
    throw new AppError('Mata kuliah tidak ditemukan', 404);
  }
  if (matkul.pjId !== user.id) {
    throw new AppError('Anda bukan PJ untuk mata kuliah ini', 403);
  }
}

module.exports = { pastikanBolehKelolaMataKuliah };
