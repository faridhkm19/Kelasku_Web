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

  return prisma.$transaction(
    async (tx) => {
      // Kunci baris mata_kuliah agar permintaan spin/kunci bersamaan untuk matkulId yang sama tidak bertabrakan
      const matkulRows =
        await tx.$queryRaw`SELECT id FROM mata_kuliah WHERE id = ${matkulId} FOR UPDATE`;
      if (matkulRows.length === 0) {
        throw new AppError('Mata kuliah tidak ditemukan', 404);
      }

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
        await tx.anggotaKelompok.deleteMany({ where: { matkulId } });
        await tx.kelompok.deleteMany({ where: { matkulId } });
      }

      // FR-31: pengacakan Fisher Yates di sisi server
      const urutanAcak = fisherYatesShuffle(mahasiswaEligible.map((m) => m.id));

      const dataKelompok = Array.from({ length: jumlahKelompok }, (_, idx) => ({
        matkulId,
        nomor: idx + 1,
        nama: `Kelompok ${idx + 1}`,
        jumlahSpin: spinSebelumnya + 1,
      }));
      const kelompokBaru = await tx.kelompok.createManyAndReturn({
        data: dataKelompok,
      });
      kelompokBaru.sort((a, b) => a.nomor - b.nomor);

      // FR-32: dibagikan bergiliran lewat bagiKelompokBergiliran, selisih antar kelompok maksimal 1
      const pembagian = bagiKelompokBergiliran(urutanAcak, jumlahKelompok);
      const dataAnggota = [];
      for (let k = 0; k < pembagian.length; k++) {
        for (const mahasiswaId of pembagian[k]) {
          dataAnggota.push({
            kelompokId: kelompokBaru[k].id,
            mahasiswaId,
            matkulId,
          });
        }
      }

      if (dataAnggota.length > 0) {
        await tx.anggotaKelompok.createMany({ data: dataAnggota });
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
    },
    { timeout: 15000 }
  );
}

// System_Design.md Bagian 6.1, dibungkus transaksi supaya pemeriksaan
// status dan penulisan status baru tidak bisa disisipi permintaan lain
async function ubahStatusKunciKelompok(matkulId, user, targetKunci) {
  await pastikanBolehKelolaMataKuliah(user, matkulId);

  return prisma.$transaction(async (tx) => {
    const matkulRows =
      await tx.$queryRaw`SELECT id FROM mata_kuliah WHERE id = ${matkulId} FOR UPDATE`;
    if (matkulRows.length === 0) {
      throw new AppError('Mata kuliah tidak ditemukan', 404);
    }

    const kelompok = await tx.kelompok.findFirst({ where: { matkulId } });

    if (targetKunci) {
      if (!kelompok || kelompok.terkunci) {
        throw new AppError('Hasil kelompok sudah dikunci atau belum dibuat', 409);
      }
      return tx.kelompok.updateMany({
        where: { matkulId },
        data: { terkunci: true, dikunciAt: new Date(), dikunciOleh: user.id },
      });
    }

    if (!kelompok || !kelompok.terkunci) {
      throw new AppError('Hasil kelompok belum dikunci atau belum dibuat', 409);
    }

    return tx.kelompok.updateMany({
      where: { matkulId },
      data: { terkunci: false, dikunciAt: null, dikunciOleh: null },
    });
  });
}

async function kunciKelompok(matkulId, user) {
  return ubahStatusKunciKelompok(matkulId, user, true);
}

async function bukaKunciKelompok(matkulId, user) {
  return ubahStatusKunciKelompok(matkulId, user, false);
}

module.exports = { daftarKelompok, spinKelompok, kunciKelompok, bukaKunciKelompok };
