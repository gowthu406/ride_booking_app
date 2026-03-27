const express = require('express');
const controller = require('../controller/userController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.patch('/profile', authMiddleware, controller.updateProfile);
router.get('/profile/:id', authMiddleware, controller.getProfile);
router.get('/profile', authMiddleware, controller.getProfile);
router.patch('/promote/:id', authMiddleware, adminMiddleware, controller.promoteToAdmin);

module.exports = router;
