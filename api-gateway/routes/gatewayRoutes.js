const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { services } = require('../config/gatewayConfig');

const router = express.Router();

const withApiPrefix = (target, basePath) =>
	createProxyMiddleware({
		target,
		changeOrigin: true,
		pathRewrite: (path) => `${basePath}${path}`
	});

router.use('/users', withApiPrefix(services.user, '/api/users'));
router.use('/rides', withApiPrefix(services.ride, '/api/rides'));
router.use('/locations', withApiPrefix(services.location, '/api/locations'));
router.use('/payments', withApiPrefix(services.payment, '/api/payments'));
router.use('/notifications', withApiPrefix(services.notification, '/api/notifications'));

module.exports = router;
