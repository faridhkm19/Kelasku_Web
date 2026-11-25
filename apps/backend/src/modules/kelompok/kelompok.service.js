const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');
const { fisherYatesShuffle, bagiKelompokBergiliran } = require('../../lib/fisherYates');
const { pastikanBolehKelolaMataKuliah } = require('../../lib/otorisasiMataKuliah');

async function daftarKelompok(matkulId, user) {
  const kelompokList = await prisma.kelompok.findMany({
    where: { matkulId },
    orderBy: { nomor: 'asc' },
    include: {
      anggota: {
        include: { mahasiswa: { select: { id: true, nama: true, npm: true } } },
      },
    },
  });

  if (kelompokList.length === 0) {
    return { terkunci: false, kelompok: [] };
  }

  const terkunci = kelompokList[0].terkunci;

  let bolehLihatDraft = false;
  if (!terkunci && user) {
    if (user.roles.includes('KETUA_KELAS')) {
      bolehLihatDraft = true;
    } else if (user.roles.includes('PJ')) {
      const matkul = await prisma.mataKuliah.findUnique({ where: { id: matkulId } });
      bolehLihatDraft = Boolean(matkul && matkul.pjId === user.id);
    }
  }

  // FR-35: hasil yang belum dikunci hanya terlihat PJ terkait dan Ketua Kelas
  if (!terkunci && !bolehLihatDraft) {
    return { terkunci: false, kelompok: [] };
  }

  return { terkunci, kelompok: kelompokList };
}

async function spinKelompok(matkulId, jumlahKelompok, dikecualikan, user) {
  await pastikanBolehKelolaMataKuliah(user, matkulId);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.kelompok.findFirst({ where: { matkulId } });

    // FR-34: tolak spin jika hasil sudah dikunci
    if (existing && existing.terkunci) {
      throw new AppError('Hasil kelompok untuk mata kuliah ini sudah dikunci', 409);
    }

    const mahasiswaEligible = await tx.mahasiswa.findMany({
      where: { aktif: true, id: { notIn: dikecualikan } },
      select: { id: true },
    });

    // FR-29: jumlah kelompok minimal 2, maksimal sebanyak mahasiswa yang disertakan
    if (jumlahKelompok > mahasiswaEligible.length) {
      throw new AppError(
        `Jumlah kelompok tidak boleh melebihi jumlah mahasiswa yang tersedia (${mahasiswaEligible.length})`,
        400
      );
    }

    const spinSebelumnya = existing ? existing.jumlahSpin : 0;

    if (existing) {
      const kelompokLama = await tx.kelompok.findMany({
        where: { matkulId },
        select: { id: true },
      });
      const idLama = kelompokLama.map((k) => k.id);
      await tx.anggotaKelompok.deleteMany({ where: { kelompokId: { in: idLama } } });
      await tx.kelompok.deleteMany({ where: { matkulId } });
    }

    // FR-31: pengacakan Fisher Yates di sisi server
    const urutanAcak = fisherYatesShuffle(mahasiswaEligible.map((m) => m.id));

    const kelompokBaru = [];
    for (let nomor = 1; nomor <= jumlahKelompok; nomor++) {
      const kelompok = await tx.kelompok.create({
        data: {
          matkulId,
          nomor,
          nama: `Kelompok ${nomor}`,
          jumlahSpin: spinSebelumnya + 1,
        },
      });
      kelompokBaru.push(kelompok);
    }

    // FR-32: dibagikan bergiliran lewat bagiKelompokBergiliran, selisih antar kelompok maksimal 1
    const pembagian = bagiKelompokBergiliran(urutanAcak, jumlahKelompok);
    for (let k = 0; k < pembagian.length; k++) {
      for (const mahasiswaId of pembagian[k]) {
        await tx.anggotaKelompok.create({
          data: {
            kelompokId: kelompokBaru[k].id,
            mahasiswaId,
            matkulId,
          },
        });
      }
    }

    return tx.kelompok.findMany({
      where: { matkulId },
      orderBy: { nomor: 'asc' },
      include: {
        anggota: {
          include: { mahasiswa: { select: { id: true, nama: true, npm: true } } },
        },
      },
    });
  });
}

async function kunciKelompok(matkulId, user) {
  await pastikanBolehKelolaMataKuliah(user, matkulId);

  // System_Design.md Bagian 6.1, dibungkus transaksi supaya pemeriksaan
  // status dan penulisan status baru tidak bisa disisipi permintaan lain
  return prisma.$transaction(async (tx) => {
    const kelompok = await tx.kelompok.findFirst({ where: { matkulId } });

    if (!kelompok || kelompok.terkunci) {
      throw new AppError('Hasil kelompok sudah dikunci atau belum dibuat', 409);
    }

    return tx.kelompok.updateMany({
      where: { matkulId },
      data: { terkunci: true, dikunciAt: new Date(), dikunciOleh: user.id },
    });
  });
}

module.exports = { daftarKelompok, spinKelompok, kunciKelompok };
