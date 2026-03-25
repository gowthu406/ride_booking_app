const express = require('express');
const controller = require('../controller/locationController');

const router = express.Router();

router.post('/update', controller.updateLocation);
router.get('/:rideId', controller.getLocationByRide);

module.exports = router;
