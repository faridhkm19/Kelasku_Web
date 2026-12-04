const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use((req, res, next) => {
  // System_Design.md Bagian 3.5, header ini wajib ada di seluruh
  // respons REST API, supaya peramban dan perangkat perantara tidak
  // menyimpan cache data yang berubah ubah seperti saldo kas atau
  // status kelompok
  res.set('Cache-Control', 'no-store');
  next();
});

// Architecture.md Bagian 6.1 & System_Design.md Bagian 11:
// izinkan domain produksi dari env, localhost pengembangan, serta domain preview Vercel
const originProduksi = process.env.ALLOWED_ORIGIN;
const POLA_PREVIEW_VERCEL = /^https:\/\/kelasku-frontend-[a-z0-9-]+-farid-hakim\.vercel\.app$/;
const originLokal = ['http://localhost:5173'];

const opsiCors = {
  origin(origin, callback) {
    // Permintaan tanpa header Origin (curl, Postman, proses sisi server lain)
    // tetap diizinkan, konsisten dengan pengujian header Cache-Control
    if (!origin) return callback(null, true);

    const diizinkan =
      origin === originProduksi ||
      originLokal.includes(origin) ||
      POLA_PREVIEW_VERCEL.test(origin);

    if (diizinkan) return callback(null, true);
    return callback(new Error('Origin tidak diizinkan oleh kebijakan CORS'));
  },
};

app.use(cors(opsiCors));
app.use(express.json());

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/auth/auth.users.routes'));
app.use('/api/mahasiswa', require('./modules/kelas/mahasiswa.routes'));
app.use('/api/mata-kuliah', require('./modules/kelas/mataKuliah.routes'));
app.use('/api/dashboard', require('./modules/dashboard/dashboard.routes'));
app.use('/api/tugas', require('./modules/tugas-materi/tugas.routes'));
app.use('/api/materi', require('./modules/tugas-materi/materi.routes'));
app.use('/api/notifikasi-push', require('./modules/push-notifikasi/push.routes'));
app.use('/api/kelompok', require('./modules/kelompok/kelompok.routes'));
app.use('/api/kas', require('./modules/kas/kas.routes'));

// Rute sementara untuk memverifikasi server berjalan dan basis data terhubung
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Rute modul fitur didaftarkan satu per satu saat modulnya dibangun (Fase 3)
// Jangan tambahkan rute modul di sini sebelum waktunya

app.use(errorHandler);

module.exports = app;
