const express = require('express');
const adminController = require('../controller/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Ride management endpoints
router.get('/rides', adminController.getAllRides);
router.get('/rides/:id', adminController.getRideById);
router.patch('/rides/:id/cancel', adminController.cancelRide);

// Stats endpoints
router.get('/stats/rides', adminController.getRideStats);
router.get('/stats/status', adminController.getRidesByStatus);

module.exports = router;
