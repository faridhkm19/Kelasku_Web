const { z } = require('zod');

const spinSchema = z.object({
  jumlahKelompok: z.number().int().min(2, 'Jumlah kelompok minimal 2'),
  dikecualikan: z.array(z.number().int()).optional().default([]),
});

module.exports = { spinSchema };
