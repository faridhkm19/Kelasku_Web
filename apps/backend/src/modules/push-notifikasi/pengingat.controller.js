const { kirimPengingatDeadline } = require('./push.service');

async function kirim(req, res, next) {
  try {
    const headerRahasia = req.headers.authorization;
    if (!process.env.CRON_SECRET || headerRahasia !== `Bearer ${process.env.CRON_SECRET}`) {
      return res.status(401).json({ error: { message: 'Tidak diizinkan' } });
    }

    const hasil = await kirimPengingatDeadline();
    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

module.exports = { kirim };
