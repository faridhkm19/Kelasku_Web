const prisma = require('../../lib/prisma');
const { hitungRekapKas } = require('../kas/kas.service');

function dateKeJamString(tanggal) {
  return tanggal.toISOString().slice(11, 16);
}

const HARI_MAP = { 1: 'SENIN', 2: 'SELASA', 3: 'RABU', 4: 'KAMIS', 5: 'JUMAT', 6: 'SABTU' };

const OFFSET_WIB_MS = 7 * 60 * 60 * 1000;

// WIB tidak memakai perubahan waktu musiman, jadi offset +7 jam ini
// tetap sepanjang tahun. Fungsi ini TIDAK mengubah data yang tersimpan,
// hanya dipakai sesaat untuk membaca tanggal/hari yang berlaku di WIB
// pada saat permintaan diterima, karena server berjalan di zona UTC.
function keWaktuWib(waktuUtc) {
  return new Date(waktuUtc.getTime() + OFFSET_WIB_MS);
}

async function ambilDashboard() {
  const sekarang = new Date();
  const sekarangWib = keWaktuWib(sekarang);

  const awalBulan = new Date(Date.UTC(sekarangWib.getUTCFullYear(), sekarangWib.getUTCMonth(), 1));
  const akhirBulan = new Date(
    Date.UTC(sekarangWib.getUTCFullYear(), sekarangWib.getUTCMonth() + 1, 0, 23, 59, 59)
  );

  const [tugasBulanIni, materiBulanIni] = await Promise.all([
    prisma.tugas.findMany({
      where: { deadline: { gte: awalBulan, lte: akhirBulan } },
      select: { id: true, judul: true, deadline: true, matkulId: true, kategori: true },
    }),
    prisma.materi.findMany({
      where: { tanggal: { gte: awalBulan, lte: akhirBulan } },
      select: { id: true, judul: true, tanggal: true, matkulId: true },
    }),
  ]);

  const kalender = [
    ...tugasBulanIni.map((t) => ({
      tanggal: t.deadline,
      tipe: 'TUGAS',
      kategori: t.kategori,
      judul: t.judul,
      matkulId: t.matkulId,
    })),
    ...materiBulanIni.map((m) => ({ tanggal: m.tanggal, tipe: 'MATERI', judul: m.judul, matkulId: m.matkulId })),
  ];

  const hariIni = HARI_MAP[sekarangWib.getUTCDay()] ?? null;
  const jadwalHariIniMentah = hariIni
    ? await prisma.mataKuliah.findMany({
        where: { hari: hariIni },
        select: { id: true, nama: true, jamMulai: true, jamSelesai: true, ruang: true, moda: true, pjId: true },
        orderBy: { jamMulai: 'asc' },
      })
    : [];
  const jadwalHariIni = jadwalHariIniMentah.map((j) => ({
    ...j,
    jamMulai: dateKeJamString(j.jamMulai),
    jamSelesai: dateKeJamString(j.jamSelesai),
  }));

  const kasBulanIni = await prisma.kasBulan.findUnique({ where: { bulan: awalBulan } });
  const ringkasanKas = kasBulanIni
    ? await hitungRekapKas(kasBulanIni.id)
    : { totalPemasukan: 0, totalPengeluaran: 0, saldoAkhir: 0, persentasePelunasan: 0 };

  // System_Design.md Bagian 9: rentang bergerak relatif waktu permintaan,
  // bukan dibulatkan tengah malam, dan tidak menyaring status selesai
  // karena status itu hanya diketahui frontend lewat local storage.
  const batasNotifikasi = new Date(sekarang.getTime() + 3 * 24 * 60 * 60 * 1000);
  const notifikasi = await prisma.tugas.findMany({
    where: { deadline: { gte: sekarang, lte: batasNotifikasi } },
    include: { matkul: { select: { nama: true } } },
    orderBy: { deadline: 'asc' },
  });

  return { kalender, jadwalHariIni, ringkasanKas, notifikasi };
}

module.exports = { ambilDashboard };
