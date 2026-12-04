const { subscribeSchema, unsubscribeSchema } = require('./push.schema');
const pushService = require('./push.service');

async function subscribe(req, res, next) {
  try {
    const data = subscribeSchema.parse(req.body);
    await pushService.simpanSubscription(data);
    res.status(201).json({ message: 'Berhasil berlangganan notifikasi push' });
  } catch (err) {
    next(err);
  }
}

async function unsubscribe(req, res, next) {
  try {
    const data = unsubscribeSchema.parse(req.body);
    await pushService.hapusSubscription(data.endpoint);
    res.status(200).json({ message: 'Berhenti berlangganan notifikasi push' });
  } catch (err) {
    next(err);
  }
}

module.exports = { subscribe, unsubscribe };
