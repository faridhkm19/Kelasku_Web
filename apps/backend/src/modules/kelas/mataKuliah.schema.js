const { z } = require('zod');

const HARI_VALUES = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
const polaJam = /^([01]\d|2[0-3]):[0-5]\d$/;

const tambahMataKuliahSchema = z
  .object({
    kode: z.string().min(1).max(10),
    nama: z.string().min(1).max(100),
    sks: z.number().int().min(1).max(6),
    dosen: z.string().min(1).max(100),
    pjId: z.number().int().optional().nullable(),
    hari: z.enum(HARI_VALUES),
    jamMulai: z.string().regex(polaJam, 'Format jam harus HH:mm'),
    jamSelesai: z.string().regex(polaJam, 'Format jam harus HH:mm'),
    ruang: z.string().min(1).max(20),
  })
  .refine((data) => data.jamSelesai > data.jamMulai, {
    message: 'Jam selesai harus lebih besar dari jam mulai',
    path: ['jamSelesai'],
  });

const updateMataKuliahSchema = z
  .object({
    kode: z.string().min(1).max(10).optional(),
    nama: z.string().min(1).max(100).optional(),
    sks: z.number().int().min(1).max(6).optional(),
    dosen: z.string().min(1).max(100).optional(),
    pjId: z.number().int().optional().nullable(),
    hari: z.enum(HARI_VALUES).optional(),
    jamMulai: z.string().regex(polaJam, 'Format jam harus HH:mm').optional(),
    jamSelesai: z.string().regex(polaJam, 'Format jam harus HH:mm').optional(),
    ruang: z.string().min(1).max(20).optional(),
  })
  .refine(
    (data) => !(data.jamMulai && data.jamSelesai) || data.jamSelesai > data.jamMulai,
    { message: 'Jam selesai harus lebih besar dari jam mulai', path: ['jamSelesai'] }
  );

const ubahModaSchema = z.object({
  moda: z.enum(['LURING', 'DARING']),
});

module.exports = { tambahMataKuliahSchema, updateMataKuliahSchema, ubahModaSchema };
