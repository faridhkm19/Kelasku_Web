const { hitungDurasiKunciMs } = require('./auth.service');

const MENIT = 60 * 1000;

describe('hitungDurasiKunciMs, pemblokiran login bertahap (FR-4)', () => {
  it('tidak memblokir sebelum percobaan gagal ke-5', () => {
    expect(hitungDurasiKunciMs(1)).toBe(0);
    expect(hitungDurasiKunciMs(4)).toBe(0);
  });

  it('memblokir 5 menit pada percobaan gagal ke-5 dan bertambah 5 menit tiap gagal berikutnya', () => {
    expect(hitungDurasiKunciMs(5)).toBe(5 * MENIT);
    expect(hitungDurasiKunciMs(6)).toBe(10 * MENIT);
    expect(hitungDurasiKunciMs(7)).toBe(15 * MENIT);
    expect(hitungDurasiKunciMs(8)).toBe(20 * MENIT);
  });

  it('membatasi durasi blokir maksimal 60 menit', () => {
    expect(hitungDurasiKunciMs(16)).toBe(60 * MENIT);
    expect(hitungDurasiKunciMs(30)).toBe(60 * MENIT);
  });
});
