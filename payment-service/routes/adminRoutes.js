const express = require('express');
const adminController = require('../controller/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Payment management endpoints
router.get('/payments', adminController.getAllPayments);
router.post('/payments/:id/refund', adminController.refundPayment);

module.exports = router;