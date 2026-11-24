const { z } = require('zod');

const tambahMateriSchema = z.object({
  matkulId: z.number().int(),
  jenis: z.string().min(1).max(20),
  judul: z.string().min(1).max(150),
  deskripsi: z.string().optional(),
  link: z
    .string()
    .url()
    .regex(/^https?:\/\//, 'Tautan harus diawali http:// atau https://'),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
  pertemuanKe: z.number().int().min(1).max(16),
});

const updateMateriSchema = z.object({
  matkulId: z.number().int().optional(),
  jenis: z.string().min(1).max(20).optional(),
  judul: z.string().min(1).max(150).optional(),
  deskripsi: z.string().optional(),
  link: z
    .string()
    .url()
    .regex(/^https?:\/\//, 'Tautan harus diawali http:// atau https://')
    .optional(),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD').optional(),
  pertemuanKe: z.number().int().min(1).max(16).optional(),
});

module.exports = { tambahMateriSchema, updateMateriSchema };
