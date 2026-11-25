// describe, it, expect tersedia sebagai global via vitest.config.js (globals: true)
const { fisherYatesShuffle, bagiKelompokBergiliran } = require('./fisherYates');

describe('fisherYatesShuffle', () => {
  it('mengembalikan permutasi dengan panjang dan elemen yang sama persis', () => {
    const asli = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const hasil = fisherYatesShuffle(asli);
    expect(hasil).toHaveLength(asli.length);
    expect([...hasil].sort((a, b) => a - b)).toEqual([...asli].sort((a, b) => a - b));
  });

  it('tidak memutasi array input', () => {
    const asli = [1, 2, 3, 4, 5];
    const salinan = [...asli];
    fisherYatesShuffle(asli);
    expect(asli).toEqual(salinan);
  });
});

describe('bagiKelompokBergiliran', () => {
  it('membagi rata tanpa sisa saat jumlah mahasiswa habis dibagi', () => {
    const ids = Array.from({ length: 10 }, (_, i) => i + 1);
    const hasil = bagiKelompokBergiliran(ids, 2);
    expect(hasil).toHaveLength(2);
    hasil.forEach((k) => expect(k).toHaveLength(5));
  });

  it('FR-32: selisih antar kelompok tidak lebih dari satu saat tidak habis dibagi', () => {
    const ids = Array.from({ length: 35 }, (_, i) => i + 1);
    const hasil = bagiKelompokBergiliran(ids, 6);
    const ukuran = hasil.map((k) => k.length);
    expect(Math.max(...ukuran) - Math.min(...ukuran)).toBeLessThanOrEqual(1);
  });

  it('seluruh mahasiswa terdistribusi tanpa duplikat maupun hilang', () => {
    const ids = Array.from({ length: 35 }, (_, i) => i + 1);
    const hasil = bagiKelompokBergiliran(ids, 6);
    const gabungan = hasil.flat().sort((a, b) => a - b);
    expect(gabungan).toEqual(ids);
  });

  it('menghasilkan larik kelompok kosong kalau jumlah mahasiswa nol', () => {
    const hasil = bagiKelompokBergiliran([], 3);
    expect(hasil).toHaveLength(3);
    hasil.forEach((k) => expect(k).toHaveLength(0));
  });
});
