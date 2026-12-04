const prisma = require('../../lib/prisma');
const webpush = require('../../lib/webPush');

async function simpanSubscription(data) {
  return prisma.pushSubscription.upsert({
    where: { endpoint: data.endpoint },
    update: { p256dh: data.keys.p256dh, auth: data.keys.auth },
    create: {
      endpoint: data.endpoint,
      p256dh: data.keys.p256dh,
      auth: data.keys.auth,
    },
  });
}

async function hapusSubscription(endpoint) {
  await prisma.pushSubscription.deleteMany({ where: { endpoint } });
}

// Dipakai PR pengiriman push berikutnya (PR3 dan PR4), BELUM dipanggil
// dari mana pun di tahap ini.
async function kirimKeSemuaSubscription(payload) {
  const semuaSubscription = await prisma.pushSubscription.findMany();
  const muatan = JSON.stringify(payload);

  const hasil = await Promise.allSettled(
    semuaSubscription.map((sub) =>
      webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        muatan
      )
    )
  );

  // Hapus subscription yang sudah tidak valid (404/410, perangkat sudah
  // tidak lagi berlangganan atau izin sudah dicabut di sisi pengguna)
  const subscriptionKadaluarsa = semuaSubscription.filter((sub, i) => {
    const r = hasil[i];
    return r.status === 'rejected' && [404, 410].includes(r.reason?.statusCode);
  });

  if (subscriptionKadaluarsa.length > 0) {
    await prisma.pushSubscription.deleteMany({
      where: { endpoint: { in: subscriptionKadaluarsa.map((s) => s.endpoint) } },
    });
  }
}

async function kirimPengingatDeadline() {
  const sekarang = new Date();
  const batasNotifikasi = new Date(sekarang.getTime() + 3 * 24 * 60 * 60 * 1000);

  const tugasMendekatiDeadline = await prisma.tugas.findMany({
    where: { deadline: { gte: sekarang, lte: batasNotifikasi } },
  });

  if (tugasMendekatiDeadline.length === 0) {
    return { terkirim: false, jumlah: 0 };
  }

  await kirimKeSemuaSubscription({
    title: 'Pengingat Deadline',
    body: `Anda memiliki ${tugasMendekatiDeadline.length} tugas dengan deadline dalam 3 hari ke depan`,
    url: '/',
  });

  return { terkirim: true, jumlah: tugasMendekatiDeadline.length };
}

module.exports = {
  simpanSubscription,
  hapusSubscription,
  kirimKeSemuaSubscription,
  kirimPengingatDeadline,
};
