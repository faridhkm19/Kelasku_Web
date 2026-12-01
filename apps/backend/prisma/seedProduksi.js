const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const ROSTER_PATH = path.join(__dirname, 'data-produksi', 'roster.json');
const PERAN_VALID = new Set(['KETUA_KELAS', 'PJ', 'BENDAHARA']);
const HARI_VALID = new Set(['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']);
const POLA_NPM = /^\d{8}$/;
const POLA_JAM = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseFlagMode(argv) {
  const args = argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const konfirmasi = args.includes('--konfirmasi');

  if (args.length !== 1 || dryRun === konfirmasi) {
    throw new Error(
      'Flag mode wajib diberikan tepat satu:\n' +
        '  node prisma/seedProduksi.js --dry-run     (pratinjau tanpa mengubah basis data)\n' +
        '  node prisma/seedProduksi.js --konfirmasi  (kosongkan 11 tabel & isi data produksi)'
    );
  }

  return dryRun ? 'dry-run' : 'konfirmasi';
}

function bacaDanValidasiRoster() {
  if (!fs.existsSync(ROSTER_PATH)) {
    throw new Error(`Berkas data produksi tidak ditemukan di: ${ROSTER_PATH}`);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(ROSTER_PATH, 'utf8'));
  } catch (err) {
    throw new Error(`Berkas roster.json bukan JSON yang valid: ${err.message}`, { cause: err });
  }

  if (
    !data ||
    !Array.isArray(data.mahasiswa) ||
    !Array.isArray(data.pengurus) ||
    !Array.isArray(data.mataKuliah)
  ) {
    throw new Error(
      'Struktur roster.json tidak valid: wajib memiliki array "mahasiswa", "pengurus", dan "mataKuliah".'
    );
  }

  const npmTerpakai = new Set();
  const usernamePengurus = new Set();
  const kodeMatkulTerpakai = new Set();

  data.mahasiswa.forEach((m, idx) => {
    if (!m || typeof m.npm !== 'string' || !POLA_NPM.test(m.npm)) {
      throw new Error(`Entri mahasiswa[${idx}] memiliki NPM tidak valid (wajib 8 digit angka).`);
    }
    if (typeof m.nama !== 'string' || m.nama.trim().length === 0 || m.nama.length > 100) {
      throw new Error(`Entri mahasiswa[${idx}] memiliki nama kosong atau melebihi 100 karakter.`);
    }
    if (npmTerpakai.has(m.npm)) {
      throw new Error(`NPM duplikat ditemukan pada mahasiswa[${idx}].`);
    }
    npmTerpakai.add(m.npm);
  });

  data.pengurus.forEach((p, idx) => {
    if (!p || typeof p.npm !== 'string' || !POLA_NPM.test(p.npm)) {
      throw new Error(`Entri pengurus[${idx}] memiliki NPM tidak valid (wajib 8 digit angka).`);
    }
    if (typeof p.nama !== 'string' || p.nama.trim().length === 0 || p.nama.length > 100) {
      throw new Error(`Entri pengurus[${idx}] memiliki nama kosong atau melebihi 100 karakter.`);
    }
    if (
      typeof p.username !== 'string' ||
      p.username.trim().length === 0 ||
      p.username.length > 50
    ) {
      throw new Error(`Entri pengurus[${idx}] memiliki username tidak valid.`);
    }
    if (!Array.isArray(p.roles) || p.roles.length === 0) {
      throw new Error(`Entri pengurus[${idx}] wajib memiliki minimal 1 peran di array "roles".`);
    }
    const rolesUnik = new Set();
    p.roles.forEach((role) => {
      if (!PERAN_VALID.has(role)) {
        throw new Error(`Entri pengurus[${idx}] memuat peran tidak dikenal: "${role}".`);
      }
      if (rolesUnik.has(role)) {
        throw new Error(`Entri pengurus[${idx}] memiliki peran duplikat: "${role}".`);
      }
      rolesUnik.add(role);
    });
    if (npmTerpakai.has(p.npm)) {
      throw new Error(
        `NPM duplikat ditemukan pada pengurus[${idx}] (pastikan tidak terdaftar ganda di mahasiswa).`
      );
    }
    if (usernamePengurus.has(p.username)) {
      throw new Error(`Username duplikat ditemukan pada pengurus[${idx}].`);
    }
    npmTerpakai.add(p.npm);
    usernamePengurus.add(p.username);
  });

  data.mataKuliah.forEach((mk, idx) => {
    if (!mk || typeof mk.kode !== 'string' || mk.kode.trim().length === 0 || mk.kode.length > 10) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki kode tidak valid (1-10 karakter).`);
    }
    if (kodeMatkulTerpakai.has(mk.kode)) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki kode duplikat: "${mk.kode}".`);
    }
    kodeMatkulTerpakai.add(mk.kode);

    if (typeof mk.nama !== 'string' || mk.nama.trim().length === 0 || mk.nama.length > 100) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki nama tidak valid (1-100 karakter).`);
    }
    if (!Number.isInteger(mk.sks) || mk.sks < 1 || mk.sks > 6) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki sks tidak valid (wajib integer 1-6).`);
    }
    if (typeof mk.dosen !== 'string' || mk.dosen.trim().length === 0 || mk.dosen.length > 100) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki dosen tidak valid (1-100 karakter).`);
    }
    if (!HARI_VALID.has(mk.hari)) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki hari tidak valid: "${mk.hari}".`);
    }
    if (typeof mk.jamMulai !== 'string' || !POLA_JAM.test(mk.jamMulai)) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki format jamMulai tidak valid (HH:mm).`);
    }
    if (typeof mk.jamSelesai !== 'string' || !POLA_JAM.test(mk.jamSelesai)) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki format jamSelesai tidak valid (HH:mm).`);
    }
    if (mk.jamSelesai <= mk.jamMulai) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki jamSelesai <= jamMulai.`);
    }
    if (typeof mk.ruang !== 'string' || mk.ruang.trim().length === 0 || mk.ruang.length > 20) {
      throw new Error(`Entri mataKuliah[${idx}] memiliki ruang tidak valid (1-20 karakter).`);
    }
    if (mk.pjUsername !== null && mk.pjUsername !== undefined) {
      if (typeof mk.pjUsername !== 'string' || !usernamePengurus.has(mk.pjUsername)) {
        throw new Error(
          `Entri mataKuliah[${idx}] menunjuk pjUsername yang tidak ada di daftar pengurus.`
        );
      }
    }
  });

  return data;
}

function waktuKeDate(jamMenit) {
  return new Date(`1970-01-01T${jamMenit}:00Z`);
}

async function hitungJumlahSaatIni(prisma) {
  const [
    mahasiswa,
    mataKuliah,
    users,
    userRoles,
    tugas,
    materi,
    kelompok,
    anggotaKelompok,
    kasBulan,
    kasPembayaran,
    kasTransaksi,
  ] = await Promise.all([
    prisma.mahasiswa.count(),
    prisma.mataKuliah.count(),
    prisma.user.count(),
    prisma.userRole.count(),
    prisma.tugas.count(),
    prisma.materi.count(),
    prisma.kelompok.count(),
    prisma.anggotaKelompok.count(),
    prisma.kasBulan.count(),
    prisma.kasPembayaran.count(),
    prisma.kasTransaksi.count(),
  ]);

  return {
    mahasiswa,
    mataKuliah,
    users,
    userRoles,
    tugas,
    materi,
    kelompok,
    anggotaKelompok,
    kasBulan,
    kasPembayaran,
    kasTransaksi,
  };
}

function cetakRingkasanPratinjau(saatIni, roster) {
  const totalUserRolesBaru = roster.pengurus.reduce((acc, p) => acc + p.roles.length, 0);
  const totalMahasiswaBaru = roster.mahasiswa.length + roster.pengurus.length;

  console.log(
    `Akan MENGHAPUS seluruh isi 11 tabel (saat ini: ` +
      `${saatIni.mahasiswa} mahasiswa, ` +
      `${saatIni.mataKuliah} mata_kuliah, ` +
      `${saatIni.users} users, ` +
      `${saatIni.userRoles} user_roles, ` +
      `${saatIni.tugas} tugas, ` +
      `${saatIni.materi} materi, ` +
      `${saatIni.kelompok} kelompok, ` +
      `${saatIni.anggotaKelompok} anggota_kelompok, ` +
      `${saatIni.kasBulan} kas_bulan, ` +
      `${saatIni.kasPembayaran} kas_pembayaran, ` +
      `${saatIni.kasTransaksi} kas_transaksi).`
  );
  console.log(
    `Akan MENGISI: ` +
      `${totalMahasiswaBaru} mahasiswa ` +
      `(${roster.mahasiswa.length} anggota biasa + ${roster.pengurus.length} pengurus), ` +
      `${roster.pengurus.length} users, ` +
      `${totalUserRolesBaru} user_roles, ` +
      `${roster.mataKuliah.length} mata_kuliah.`
  );
}

async function jalankanPengisianProduksi(prisma, roster) {
  const passwordAwal =
    process.env.SEED_PRODUKSI_PASSWORD_AWAL || 'ganti-saya-saat-login-pertama';

  // Hash password sebelum membuka transaksi agar lock/transaksi DB berlangsung cepat
  const hashPerPengurus = new Map();
  await Promise.all(
    roster.pengurus.map(async (p) => {
      const hash = await bcrypt.hash(passwordAwal, 10);
      hashPerPengurus.set(p.username, hash);
    })
  );

  const ringkasanHasil = await prisma.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe(
        'TRUNCATE TABLE kas_transaksi, kas_pembayaran, kas_bulan, anggota_kelompok, kelompok, materi, tugas, mata_kuliah, user_roles, users, mahasiswa RESTART IDENTITY CASCADE;'
      );

      let jumlahMahasiswaBiasa = 0;
      if (roster.mahasiswa.length > 0) {
        const hasilBiasa = await tx.mahasiswa.createMany({
          data: roster.mahasiswa.map((m) => ({
            npm: m.npm.trim(),
            nama: m.nama.trim(),
            aktif: true,
          })),
        });
        jumlahMahasiswaBiasa = hasilBiasa.count;
      }

      const usernameKeUserId = new Map();
      let jumlahUserRoles = 0;
      const daftarRingkasPengurus = [];

      for (const p of roster.pengurus) {
        const mahasiswa = await tx.mahasiswa.create({
          data: {
            npm: p.npm.trim(),
            nama: p.nama.trim(),
            aktif: true,
          },
        });

        const user = await tx.user.create({
          data: {
            mahasiswaId: mahasiswa.id,
            username: p.username.trim(),
            passwordHash: hashPerPengurus.get(p.username),
            harusGantiPassword: true,
          },
        });

        await tx.userRole.createMany({
          data: p.roles.map((role) => ({ userId: user.id, role })),
        });

        jumlahUserRoles += p.roles.length;
        usernameKeUserId.set(p.username, user.id);
        daftarRingkasPengurus.push({ username: p.username, roles: p.roles });
      }

      for (const mk of roster.mataKuliah) {
        const pjId = mk.pjUsername ? usernameKeUserId.get(mk.pjUsername) : null;
        await tx.mataKuliah.create({
          data: {
            kode: mk.kode.trim(),
            nama: mk.nama.trim(),
            sks: mk.sks,
            dosen: mk.dosen.trim(),
            hari: mk.hari,
            jamMulai: waktuKeDate(mk.jamMulai),
            jamSelesai: waktuKeDate(mk.jamSelesai),
            ruang: mk.ruang.trim(),
            pjId,
          },
        });
      }

      return {
        mahasiswa: jumlahMahasiswaBiasa + roster.pengurus.length,
        users: roster.pengurus.length,
        userRoles: jumlahUserRoles,
        mataKuliah: roster.mataKuliah.length,
        daftarRingkasPengurus,
      };
    },
    { timeout: 30000 }
  );

  console.log('\nPengisian data produksi berhasil:');
  console.log(`- mahasiswa   : ${ringkasanHasil.mahasiswa} baris`);
  console.log(`- users       : ${ringkasanHasil.users} baris`);
  console.log(`- user_roles  : ${ringkasanHasil.userRoles} baris`);
  console.log(`- mata_kuliah : ${ringkasanHasil.mataKuliah} baris`);
  console.log('');

  for (const akun of ringkasanHasil.daftarRingkasPengurus) {
    console.log(
      `Akun pengurus: username ${akun.username}, peran ${akun.roles.join(', ')}, password awal sesuai SEED_PRODUKSI_PASSWORD_AWAL, wajib diganti saat login pertama.`
    );
  }
}

async function main() {
  const mode = parseFlagMode(process.argv);
  const roster = bacaDanValidasiRoster();
  const prisma = new PrismaClient();

  try {
    const saatIni = await hitungJumlahSaatIni(prisma);
    cetakRingkasanPratinjau(saatIni, roster);

    if (mode === 'dry-run') {
      console.log('\nMode --dry-run selesai. Tidak ada perubahan pada basis data.');
      return;
    }

    await jalankanPengisianProduksi(prisma, roster);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Gagal menjalankan seedProduksi:', err.message);
  process.exit(1);
});
