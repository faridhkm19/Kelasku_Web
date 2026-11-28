const prisma = require('../../lib/prisma');
const AppError = require('../../lib/AppError');

async function hitungRekapKas(kasBulanId) {
  const transaksi = await prisma.kasTransaksi.findMany({
    where: { kasBulanId, dibatalkanAt: null },
  });

  const pemasukan = transaksi
    .filter((t) => t.jenis === 'PEMASUKAN' || t.jenis === 'SALDO_AWAL')
    .reduce((total, t) => total + t.nominal, 0);
  const pengeluaran = transaksi
    .filter((t) => t.jenis === 'PENGELUARAN')
    .reduce((total, t) => total + t.nominal, 0);

  const totalMahasiswaAktif = await prisma.mahasiswa.count({ where: { aktif: true } });
  const sudahBayar = await prisma.kasPembayaran.count({
    where: { kasBulanId, dibatalkanAt: null },
  });

  return {
    totalPemasukan: pemasukan,
    totalPengeluaran: pengeluaran,
    saldoAkhir: pemasukan - pengeluaran,
    persentasePelunasan: totalMahasiswaAktif === 0 ? 0 : (sudahBayar / totalMahasiswaAktif) * 100,
  };
}

function formatBulanSekarang() {
  const sekarang = new Date();
  const tahun = sekarang.getUTCFullYear();
  const bulan = String(sekarang.getUTCMonth() + 1).padStart(2, '0');
  return `${tahun}-${bulan}`;
}

async function ambilAtauBuatKasBulan(bulanStr, tx = prisma) {
  const bulanDate = new Date(`${bulanStr}-01T00:00:00.000Z`);
  let kasBulan = await tx.kasBulan.findUnique({ where: { bulan: bulanDate } });
  if (!kasBulan) {
    // Catatan: nominalIuran diisi 0 sebagai placeholder, lihat
    // keputusan terbuka baru di Agents.md Bagian 3 soal kolom ini.
    kasBulan = await tx.kasBulan.create({
      data: { bulan: bulanDate, nominalIuran: 0 },
    });
  }
  return kasBulan;
}

async function buatNoInvoice(kasBulanId, bulanStr, tx) {
  const kodeBulan = bulanStr.replace('-', '');
  const jumlah = await tx.kasTransaksi.count({ where: { kasBulanId } });
  return `INV-${kodeBulan}-${jumlah + 1}`;
}

async function catatSaldoAwal(nominal, user) {
  // FR-36: saldo awal hanya boleh dicatat sekali sepanjang umur aplikasi
  const sudahAda = await prisma.kasTransaksi.count({
    where: { jenis: 'SALDO_AWAL' },
  });
  if (sudahAda > 0) {
    throw new AppError('Saldo awal sudah pernah dicatat sebelumnya', 409);
  }

  const bulanStr = formatBulanSekarang();

  return prisma.$transaction(async (tx) => {
    const kasBulan = await ambilAtauBuatKasBulan(bulanStr, tx);
    const noInvoice = await buatNoInvoice(kasBulan.id, bulanStr, tx);

    return tx.kasTransaksi.create({
      data: {
        kasBulanId: kasBulan.id,
        jenis: 'SALDO_AWAL',
        tanggal: new Date(),
        keterangan: 'Saldo awal kas',
        nominal,
        noInvoice,
        dicatatOleh: user.id,
      },
    });
  });
}

async function ambilKasBulan(bulanStr) {
  const bulanDate = new Date(`${bulanStr}-01T00:00:00.000Z`);
  const kasBulan = await prisma.kasBulan.findUnique({ where: { bulan: bulanDate } });

  const mahasiswaAktif = await prisma.mahasiswa.findMany({
    where: { aktif: true },
    select: { id: true, nama: true, npm: true },
    orderBy: { nama: 'asc' },
  });

  if (!kasBulan) {
    return {
      rekap: { totalPemasukan: 0, totalPengeluaran: 0, saldoAkhir: 0, persentasePelunasan: 0 },
      pembayaran: mahasiswaAktif.map((m) => ({ ...m, sudahBayar: false })),
      transaksi: [],
    };
  }

  const rekap = await hitungRekapKas(kasBulan.id);

  const pembayaranAktif = await prisma.kasPembayaran.findMany({
    where: { kasBulanId: kasBulan.id, dibatalkanAt: null },
    select: { id: true, mahasiswaId: true },
  });
  const pembayaranMap = new Map(pembayaranAktif.map((p) => [p.mahasiswaId, p.id]));
  const pembayaran = mahasiswaAktif.map((m) => ({
    ...m,
    sudahBayar: pembayaranMap.has(m.id),
    pembayaranId: pembayaranMap.get(m.id) ?? null,
  }));

  const transaksi = await prisma.kasTransaksi.findMany({
    where: { kasBulanId: kasBulan.id },
    orderBy: { tanggal: 'asc' },
  });

  return { rekap, pembayaran, transaksi };
}

async function catatPembayaran(bulanStr, mahasiswaId, buktiLink, user) {
  const kasBulan = await ambilAtauBuatKasBulan(bulanStr);
  try {
    return await prisma.kasPembayaran.create({
      data: {
        kasBulanId: kasBulan.id,
        mahasiswaId,
        buktiLink,
        dicatatOleh: user.id,
        dibayarAt: new Date(),
      },
    });
  } catch (err) {
    // FR-38, System_Design 6.2: tangkap pelanggaran indeks unik parsial
    if (err.code === 'P2002') {
      throw new AppError('Pembayaran untuk mahasiswa ini pada bulan ini sudah tercatat', 409);
    }
    throw err;
  }
}

async function batalkanPembayaran(pembayaranId, user) {
  const pembayaran = await prisma.kasPembayaran.findUnique({ where: { id: pembayaranId } });
  if (!pembayaran) {
    throw new AppError('Data pembayaran tidak ditemukan', 404);
  }
  if (pembayaran.dibatalkanAt) {
    throw new AppError('Pembayaran ini sudah dibatalkan sebelumnya', 409);
  }

  return prisma.kasPembayaran.update({
    where: { id: pembayaranId },
    data: { dibatalkanAt: new Date(), dibatalkanOleh: user.id },
  });
}

async function tambahTransaksi(bulanStr, data, user) {
  return prisma.$transaction(async (tx) => {
    const kasBulan = await ambilAtauBuatKasBulan(bulanStr, tx);
    const noInvoice = await buatNoInvoice(kasBulan.id, bulanStr, tx);

    // FR-40: tautan bukti wajib untuk pengeluaran, sudah divalidasi Zod,
    // CHECK constraint di basis data (System_Design 2.10) jadi lapisan kedua
    return tx.kasTransaksi.create({
      data: {
        kasBulanId: kasBulan.id,
        jenis: data.jenis,
        tanggal: new Date(data.tanggal),
        keterangan: data.keterangan,
        nominal: data.nominal,
        buktiLink: data.buktiLink,
        noInvoice,
        dicatatOleh: user.id,
      },
    });
  });
}

// eslint-disable-next-line no-unused-vars
async function batalkanTransaksi(transaksiId, alasan, user) {
  const transaksi = await prisma.kasTransaksi.findUnique({ where: { id: transaksiId } });
  if (!transaksi) {
    throw new AppError('Transaksi tidak ditemukan', 404);
  }
  if (transaksi.dibatalkanAt) {
    throw new AppError('Transaksi ini sudah dibatalkan sebelumnya', 409);
  }
  if (transaksi.jenis === 'SALDO_AWAL') {
    throw new AppError('Saldo awal tidak dapat dibatalkan lewat endpoint ini', 409);
  }

  // FR-41: pembatalan wajib disertai alasan, tidak menghapus baris asli
  return prisma.kasTransaksi.update({
    where: { id: transaksiId },
    data: { dibatalkanAt: new Date(), alasanBatal: alasan },
  });
}

module.exports = {
  hitungRekapKas,
  formatBulanSekarang,
  ambilAtauBuatKasBulan,
  buatNoInvoice,
  catatSaldoAwal,
  ambilKasBulan,
  catatPembayaran,
  batalkanPembayaran,
  tambahTransaksi,
  batalkanTransaksi,
};
