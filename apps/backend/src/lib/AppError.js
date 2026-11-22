// Kelas error bisnis yang dilempar dari lapisan service
// Dipakai di seluruh modul untuk membedakan error bisnis dari error tak terduga
// Contoh: throw new AppError('Deadline tidak boleh sudah lewat', 400) — System_Design.md Bagian 8
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
