const express = require('express');
const controller = require('../controller/userController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.patch('/profile', authMiddleware, controller.updateProfile);
router.get('/profile/:id', authMiddleware, controller.getProfile);
router.get('/profile', authMiddleware, controller.getProfile);

module.exports = router;
