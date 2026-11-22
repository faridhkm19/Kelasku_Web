const { ZodError } = require('zod');
const AppError = require('../lib/AppError');

// Middleware error terpusat empat argumen, dipasang paling akhir di app.js
// System_Design.md Bagian 10.1
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Kasus 1: Error bisnis yang dilempar lewat AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message },
    });
  }

  // Kasus 2: Kegagalan validasi Zod
  if (err instanceof ZodError) {
    const fields = {};
    const issues = err.errors || err.issues || [];
    issues.forEach((e) => {
      const kolom = e.path.join('.');
      fields[kolom] = e.message;
    });
    return res.status(400).json({
      error: {
        message: 'Data yang dikirim tidak valid',
        fields,
      },
    });
  }

  // Kasus 3: Error tak terduga di server — catat ke log, jangan kirim detail ke klien
  console.error(err);
  return res.status(500).json({
    error: { message: 'Terjadi kesalahan pada server' },
  });
}

module.exports = errorHandler;
