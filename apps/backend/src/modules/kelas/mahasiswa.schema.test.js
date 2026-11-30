// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { tambahMahasiswaSchema } = require('./mahasiswa.schema');

describe('tambahMahasiswaSchema, validasi NPM (FR-16)', () => {
  it('menerima NPM 8 digit angka beserta nama yang valid', () => {
    const hasil = tambahMahasiswaSchema.safeParse({
      npm: '99999999',
      nama: 'Contoh',
    });
    expect(hasil.success).toBe(true);
  });

  it('menolak NPM yang bukan 8 digit angka', () => {
    const hasil = tambahMahasiswaSchema.safeParse({
      npm: '123',
      nama: 'Contoh',
    });
    expect(hasil.success).toBe(false);
  });
});
