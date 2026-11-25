// describe, it, expect, vi, afterEach tersedia sebagai global via vitest.config.js (globals: true)
const prisma = require('../../lib/prisma');
const { hitungRekapKas } = require('./kas.service');

describe('hitungRekapKas', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menjumlahkan saldo awal dan pemasukan, dikurangi pengeluaran', async () => {
    vi.spyOn(prisma.kasTransaksi, 'findMany').mockResolvedValue([
      { jenis: 'SALDO_AWAL', nominal: 500000 },
      { jenis: 'PEMASUKAN', nominal: 200000 },
      { jenis: 'PENGELUARAN', nominal: 50000 },
    ]);
    vi.spyOn(prisma.mahasiswa, 'count').mockResolvedValue(10);
    vi.spyOn(prisma.kasPembayaran, 'count').mockResolvedValue(4);

    const hasil = await hitungRekapKas(1);

    expect(hasil.totalPemasukan).toBe(700000);
    expect(hasil.totalPengeluaran).toBe(50000);
    expect(hasil.saldoAkhir).toBe(650000);
    expect(hasil.persentasePelunasan).toBe(40);
  });

  it('transaksi yang dibatalkan tidak ikut dihitung, memastikan fungsi memanggil findMany dengan benar', async () => {
    const findManyMock = vi.spyOn(prisma.kasTransaksi, 'findMany').mockResolvedValue([
      { jenis: 'PEMASUKAN', nominal: 100000 },
    ]);
    vi.spyOn(prisma.mahasiswa, 'count').mockResolvedValue(5);
    vi.spyOn(prisma.kasPembayaran, 'count').mockResolvedValue(0);

    await hitungRekapKas(42);

    expect(findManyMock).toHaveBeenCalledWith({
      where: { kasBulanId: 42, dibatalkanAt: null },
    });
  });

  it('mengembalikan persentasePelunasan nol tanpa pembagian dengan nol saat belum ada mahasiswa aktif', async () => {
    vi.spyOn(prisma.kasTransaksi, 'findMany').mockResolvedValue([]);
    vi.spyOn(prisma.mahasiswa, 'count').mockResolvedValue(0);
    vi.spyOn(prisma.kasPembayaran, 'count').mockResolvedValue(0);

    const hasil = await hitungRekapKas(1);

    expect(hasil.persentasePelunasan).toBe(0);
    expect(hasil.saldoAkhir).toBe(0);
  });

  it('saldoAkhir bisa negatif kalau pengeluaran melebihi pemasukan', async () => {
    vi.spyOn(prisma.kasTransaksi, 'findMany').mockResolvedValue([
      { jenis: 'SALDO_AWAL', nominal: 100000 },
      { jenis: 'PENGELUARAN', nominal: 150000 },
    ]);
    vi.spyOn(prisma.mahasiswa, 'count').mockResolvedValue(3);
    vi.spyOn(prisma.kasPembayaran, 'count').mockResolvedValue(0);

    const hasil = await hitungRekapKas(1);

    expect(hasil.saldoAkhir).toBe(-50000);
  });
});
