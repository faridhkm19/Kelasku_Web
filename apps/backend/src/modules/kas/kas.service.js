const prisma = require('../../lib/prisma');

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

module.exports = { hitungRekapKas };
