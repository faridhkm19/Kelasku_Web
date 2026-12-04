const express = require('express');
const pushController = require('./push.controller');
const pengingatController = require('./pengingat.controller');

const router = express.Router();
router.post('/subscribe', pushController.subscribe);
router.delete('/subscribe', pushController.unsubscribe);
router.post('/kirim-pengingat-deadline', pengingatController.kirim);

module.exports = router;
