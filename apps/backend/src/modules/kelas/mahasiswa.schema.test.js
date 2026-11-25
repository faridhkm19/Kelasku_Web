// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { tambahMahasiswaSchema } = require('./mahasiswa.schema');

describe('tambahMahasiswaSchema, validasi NPM (FR-16)', () => {
  it('menerima NPM 8 digit angka beserta data lain yang valid', () => {
    const hasil = tambahMahasiswaSchema.safeParse({
      npm: '99999999',
      nama: 'Contoh',
      email: 'contoh@test.ac.id',
      noHp: '080000000000',
    });
    expect(hasil.success).toBe(true);
  });

  it('menolak NPM yang bukan 8 digit angka', () => {
    const hasil = tambahMahasiswaSchema.safeParse({
      npm: '123',
      nama: 'Contoh',
      email: 'contoh@test.ac.id',
      noHp: '080000000000',
    });
    expect(hasil.success).toBe(false);
  });
});
