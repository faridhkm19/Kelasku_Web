// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { tambahTugasSchema } = require('./tugas.schema');

const DATA_DASAR = {
  matkulId: 1,
  judul: 'Tugas Contoh',
  deadline: '2099-01-01T00:00:00.000Z',
  kategori: 'TUGAS',
};

describe('tambahTugasSchema, validasi tautan lampiran (FR-23)', () => {
  it('menerima tanpa tautanLampiran sama sekali', () => {
    expect(tambahTugasSchema.safeParse(DATA_DASAR).success).toBe(true);
  });

  it('menerima tautan yang diawali https://', () => {
    const hasil = tambahTugasSchema.safeParse({
      ...DATA_DASAR,
      tautanLampiran: 'https://drive.google.com/contoh',
    });
    expect(hasil.success).toBe(true);
  });

  it('menolak tautan yang bukan http atau https', () => {
    const hasil = tambahTugasSchema.safeParse({
      ...DATA_DASAR,
      tautanLampiran: 'ftp://contoh.com/berkas',
    });
    expect(hasil.success).toBe(false);
  });
});
