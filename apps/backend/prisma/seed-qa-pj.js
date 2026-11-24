const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const npm = '77777777';
  const password = process.env.SEED_QA_PASSWORD || 'ganti-saya-123';

  const mahasiswa = await prisma.mahasiswa.create({
    data: {
      npm,
      nama: 'Akun QA PJ Mata Kuliah (Pengembangan)',
      email: 'qa.pj.dev@contoh.ac.id',
      noHp: '080000000077',
      aktif: true,
    },
  });

  const user = await prisma.user.create({
    data: {
      mahasiswaId: mahasiswa.id,
      username: npm,
      passwordHash: await bcrypt.hash(password, 10),
      harusGantiPassword: true,
    },
  });

  await prisma.userRole.create({
    data: { userId: user.id, role: 'PJ' },
  });

  console.log(`Akun QA PJ dibuat, username ${npm}, password "${password}", id user ${user.id}.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
