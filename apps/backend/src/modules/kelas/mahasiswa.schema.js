const { z } = require('zod');

const tambahMahasiswaSchema = z.object({
  npm: z.string().regex(/^\d{8}$/, 'NPM harus terdiri dari 8 digit angka'),
  nama: z.string().min(1, 'Nama wajib diisi').max(100),
  email: z.string().email('Format email tidak valid').max(100),
  noHp: z.string().min(8, 'Nomor HP tidak valid').max(15),
});

const updateMahasiswaSchema = z.object({
  npm: z.string().regex(/^\d{8}$/, 'NPM harus terdiri dari 8 digit angka').optional(),
  nama: z.string().min(1).max(100).optional(),
  email: z.string().email('Format email tidak valid').max(100).optional(),
  noHp: z.string().min(8).max(15).optional(),
});

const statusMahasiswaSchema = z.object({
  aktif: z.boolean(),
});

module.exports = { tambahMahasiswaSchema, updateMahasiswaSchema, statusMahasiswaSchema };
