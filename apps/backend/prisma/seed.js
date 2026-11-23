const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  // eslint-disable-next-line no-unused-vars
  const mahasiswaContoh = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.mahasiswa.create({
        data: {
          npm: `1000000${i + 1}`,
          nama: `Mahasiswa Contoh ${i + 1}`,
          email: `mahasiswa.contoh${i + 1}@contoh.ac.id`,
          noHp: `08000000000${i + 1}`,
          aktif: true,
        },
      })
    )
  );

  await prisma.mataKuliah.create({
    data: {
      kode: 'MK001',
      nama: 'Mata Kuliah Contoh',
      sks: 3,
      dosen: 'Dosen Contoh',
      hari: 'SENIN',
      jamMulai: new Date('1970-01-01T08:00:00Z'),
      jamSelesai: new Date('1970-01-01T10:00:00Z'),
      ruang: 'Lab Contoh',
    },
  });

  // Akun Ketua Kelas untuk pengembangan lokal saja, bukan identitas
  // sungguhan. Akun production sesungguhnya dibuat terpisah di Fase 8.
  const npmKetuaKelasContoh = '99999999';
  const mahasiswaKetuaKelas = await prisma.mahasiswa.create({
    data: {
      npm: npmKetuaKelasContoh,
      nama: 'Ketua Kelas (Akun Pengembangan)',
      email: 'ketua.kelas.dev@contoh.ac.id',
      noHp: '080000000099',
      aktif: true,
    },
  });

  const passwordAwal = process.env.SEED_KETUA_KELAS_PASSWORD || 'ganti-saya-123';
  const passwordHash = await bcrypt.hash(passwordAwal, 10);

  const userKetuaKelas = await prisma.user.create({
    data: {
      mahasiswaId: mahasiswaKetuaKelas.id,
      username: npmKetuaKelasContoh,
      passwordHash,
      harusGantiPassword: true,
    },
  });

  await prisma.userRole.create({
    data: {
      userId: userKetuaKelas.id,
      role: 'KETUA_KELAS',
    },
  });

  console.log('Seed selesai.');
  console.log(
    `Akun Ketua Kelas (dev): username ${npmKetuaKelasContoh}, password awal "${passwordAwal}", wajib diganti saat login pertama.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
