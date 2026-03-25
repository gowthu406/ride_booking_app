const express = require('express');
const controller = require('../controller/notificationController');

const router = express.Router();

router.post('/email', controller.sendEmail);

module.exports = router;
