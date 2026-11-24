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

const transaksiSchema = z
  .object({
    jenis: z.enum(['PEMASUKAN', 'PENGELUARAN']),
    tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
    keterangan: z.string().min(1, 'Keterangan wajib diisi'),
    nominal: z.number().int().positive('Nominal harus lebih besar dari nol'),
    buktiLink: z
      .string()
      .regex(/^https?:\/\//, 'Tautan bukti harus diawali http:// atau https://')
      .optional(),
  })
  .refine((data) => data.jenis !== 'PENGELUARAN' || Boolean(data.buktiLink), {
    message: 'Tautan bukti wajib diisi untuk transaksi pengeluaran',
    path: ['buktiLink'],
  });

const batalTransaksiSchema = z.object({
  alasan: z.string().min(1, 'Alasan pembatalan wajib diisi'),
});

module.exports = {
  saldoAwalSchema,
  bayarSchema,
  transaksiSchema,
  batalTransaksiSchema,
};
