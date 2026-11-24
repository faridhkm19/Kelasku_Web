const { z } = require('zod');

const tambahTugasSchema = z.object({
  matkulId: z.number().int(),
  judul: z.string().min(1).max(150),
  deskripsi: z.string().optional(),
  deadline: z.string().datetime(),
  tautanLampiran: z
    .string()
    .url()
    .regex(/^https?:\/\//, 'Tautan harus diawali http:// atau https://')
    .optional(),
  kategori: z.enum(['TUGAS', 'UJIAN']),
});

const updateTugasSchema = z.object({
  matkulId: z.number().int().optional(),
  judul: z.string().min(1).max(150).optional(),
  deskripsi: z.string().optional(),
  deadline: z.string().datetime().optional(),
  tautanLampiran: z
    .string()
    .url()
    .regex(/^https?:\/\//, 'Tautan harus diawali http:// atau https://')
    .optional(),
  kategori: z.enum(['TUGAS', 'UJIAN']).optional(),
});

module.exports = { tambahTugasSchema, updateTugasSchema };
