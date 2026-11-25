const { randomInt } = require('crypto');

function fisherYatesShuffle(mahasiswaIds) {
  const hasil = [...mahasiswaIds];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

function bagiKelompokBergiliran(daftarIdTeracak, jumlahKelompok) {
  const kelompok = Array.from({ length: jumlahKelompok }, () => []);
  daftarIdTeracak.forEach((id, i) => {
    kelompok[i % jumlahKelompok].push(id);
  });
  return kelompok;
}

module.exports = { fisherYatesShuffle, bagiKelompokBergiliran };
