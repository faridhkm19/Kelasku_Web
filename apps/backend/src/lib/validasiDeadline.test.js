// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { deadlineSudahLewat } = require('./validasiDeadline');

describe('deadlineSudahLewat', () => {
  it('FR-24: mengembalikan true untuk tanggal yang sudah lewat', () => {
    expect(deadlineSudahLewat('2020-01-01T00:00:00.000Z')).toBe(true);
  });

  it('mengembalikan false untuk tanggal di masa depan', () => {
    const tahunDepan = new Date();
    tahunDepan.setFullYear(tahunDepan.getFullYear() + 1);
    expect(deadlineSudahLewat(tahunDepan.toISOString())).toBe(false);
  });
});
