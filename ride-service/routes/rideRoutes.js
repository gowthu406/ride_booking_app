const express = require('express');
const controller = require('../controller/rideController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.post('/', controller.createRide);
router.post('/create', controller.createRide);
router.get('/history/:userId', controller.getRideHistory);
router.get('/history', controller.getRideHistory);
router.get('/scheduled/:userId', controller.getScheduledRides);
router.get('/scheduled', controller.getScheduledRides);
router.post('/:id/rating', controller.rateRide);
router.get('/:id', controller.getRideById);
router.patch('/:id/status', controller.updateRideStatus);

module.exports = router;
