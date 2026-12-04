const express = require('express');
const pushController = require('./push.controller');

const router = express.Router();
router.post('/subscribe', pushController.subscribe);
router.delete('/subscribe', pushController.unsubscribe);

module.exports = router;
