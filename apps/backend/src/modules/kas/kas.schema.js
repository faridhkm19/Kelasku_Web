const { z } = require('zod');

const saldoAwalSchema = z.object({
  nominal: z.number().int().positive('Nominal harus lebih besar dari nol'),
});

const bayarSchema = z.object({
  mahasiswaId: z.number().int(),
  buktiLink: z
    .string()
    .regex(/^https?:\/\//, 'Tautan bukti harus diawali http:// atau https://')
    .optional(),
});

module.exports = { saldoAwalSchema, bayarSchema };
