const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { services } = require('../config/gatewayConfig');

const router = express.Router();

const withApiPrefix = (target, basePath) => {
    const mountPath = basePath.replace('/api', '');
  return createProxyMiddleware({
        target,
        changeOrigin: true,
    // rewrite incoming path to the service base path.
    // Some requests arrive with the mount prefix (e.g. '/payments/create-order')
    // and some arrive without it (e.g. '/create-order') depending on how the
    // proxy is mounted. Handle both by either replacing the mountPath or
    // prefixing the basePath.
    pathRewrite: (path) => {
      if (path.startsWith(mountPath)) {
        return path.replace(new RegExp(`^${mountPath}`), basePath);
      }
      return basePath + path;
    },
        onError: (err, req, res) => {
            console.error('[proxy error]', err && err.message);
            if (!res.headersSent) res.status(502).json({ success: false, message: 'Bad gateway proxy error' });
        }
    });
};

// NOTE: temporary bypass handlers removed — use proxy middleware routes below

router.use('/users', withApiPrefix(services.user, '/api/users'));
router.use('/rides', withApiPrefix(services.ride, '/api/rides'));
router.use('/locations', withApiPrefix(services.location, '/api/locations'));
router.use('/payments', withApiPrefix(services.payment, '/api/payments'));
router.use('/notifications', withApiPrefix(services.notification, '/api/notifications'));

module.exports = router;
