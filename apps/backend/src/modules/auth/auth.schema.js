const { z } = require('zod');

const loginSchema = z.object({
  npm: z.string().regex(/^\d{8}$/, 'NPM harus terdiri dari 8 digit angka'),
  password: z.string().min(1, 'Password wajib diisi'),
});

const gantiPasswordSchema = z.object({
  passwordLama: z.string().min(1, 'Password lama wajib diisi'),
  passwordBaru: z.string().min(8, 'Kata sandi baru minimal 8 karakter'),
});

const resetPasswordSchema = z.object({
  passwordBaru: z.string().min(8, 'Kata sandi baru minimal 8 karakter'),
});

module.exports = { loginSchema, gantiPasswordSchema, resetPasswordSchema };
