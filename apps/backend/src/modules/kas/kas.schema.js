const { z } = require('zod');

const saldoAwalSchema = z.object({
  nominal: z.number().int().positive('Nominal harus lebih besar dari nol'),
});

module.exports = { saldoAwalSchema };
