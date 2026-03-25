const express = require('express');
const controller = require('../controller/paymentController');

const router = express.Router();

router.post('/create-order', controller.createOrder);
router.post('/verify', controller.verifyPayment);

module.exports = router;
