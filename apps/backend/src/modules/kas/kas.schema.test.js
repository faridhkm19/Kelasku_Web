// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { transaksiSchema } = require('./kas.schema');

const DATA_DASAR = {
  jenis: 'PEMASUKAN',
  tanggal: '2026-01-15',
  keterangan: 'Contoh pemasukan',
  nominal: 100000,
};

describe('transaksiSchema, validasi tautan bukti (FR-40)', () => {
  it('menerima pemasukan tanpa buktiLink', () => {
    expect(transaksiSchema.safeParse(DATA_DASAR).success).toBe(true);
  });

  it('menolak pengeluaran tanpa buktiLink', () => {
    const hasil = transaksiSchema.safeParse({ ...DATA_DASAR, jenis: 'PENGELUARAN' });
    expect(hasil.success).toBe(false);
  });

  it('menerima pengeluaran dengan buktiLink yang valid', () => {
    const hasil = transaksiSchema.safeParse({
      ...DATA_DASAR,
      jenis: 'PENGELUARAN',
      buktiLink: 'https://contoh.ac.id/nota',
    });
    expect(hasil.success).toBe(true);
  });

  it('menolak buktiLink yang bukan http atau https', () => {
    const hasil = transaksiSchema.safeParse({
      ...DATA_DASAR,
      jenis: 'PENGELUARAN',
      buktiLink: 'ftp://contoh.ac.id/nota',
    });
    expect(hasil.success).toBe(false);
  });
});
