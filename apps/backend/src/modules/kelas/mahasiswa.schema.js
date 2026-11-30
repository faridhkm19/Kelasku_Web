const { z } = require('zod');

const tambahMahasiswaSchema = z.object({
  npm: z.string().regex(/^\d{8}$/, 'NPM harus terdiri dari 8 digit angka'),
  nama: z.string().min(1, 'Nama wajib diisi').max(100),
});

const updateMahasiswaSchema = z.object({
  npm: z.string().regex(/^\d{8}$/, 'NPM harus terdiri dari 8 digit angka').optional(),
  nama: z.string().min(1, 'Nama wajib diisi').max(100).optional(),
});

const statusMahasiswaSchema = z.object({
  aktif: z.boolean(),
});

module.exports = { tambahMahasiswaSchema, updateMahasiswaSchema, statusMahasiswaSchema };
