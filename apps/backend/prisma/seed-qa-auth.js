const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const npm = '88888888';
  const password = process.env.SEED_QA_PASSWORD || 'ganti-saya-123';

  const mahasiswa = await prisma.mahasiswa.create({
    data: {
      npm,
      nama: 'Akun QA Bendahara (Pengembangan)',
      email: 'qa.bendahara.dev@contoh.ac.id',
      noHp: '080000000088',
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
    data: { userId: user.id, role: 'BENDAHARA' },
  });

  console.log(`Akun QA Bendahara dibuat, username ${npm}, password "${password}".`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
