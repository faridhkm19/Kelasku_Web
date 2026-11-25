// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { tambahMateriSchema } = require('./materi.schema');

const DATA_DASAR = {
  matkulId: 1,
  jenis: 'slide',
  judul: 'Materi Contoh',
  link: 'https://drive.google.com/contoh',
  tanggal: '2026-01-15',
  pertemuanKe: 1,
};

describe('tambahMateriSchema, validasi tautan (FR-25)', () => {
  it('menerima tautan yang diawali http:// atau https://', () => {
    expect(tambahMateriSchema.safeParse(DATA_DASAR).success).toBe(true);
  });

  it('menolak tautan yang bukan http atau https', () => {
    const hasil = tambahMateriSchema.safeParse({ ...DATA_DASAR, link: 'ftp://contoh.com' });
    expect(hasil.success).toBe(false);
  });

  it('menolak pertemuanKe di luar rentang 1 sampai 16', () => {
    const hasil = tambahMateriSchema.safeParse({ ...DATA_DASAR, pertemuanKe: 17 });
    expect(hasil.success).toBe(false);
  });
});
