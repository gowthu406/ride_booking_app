const userService = require('../services/userService');
const { sendWelcomeEmail } = require('../services/emailService');

exports.register = async (req, res) => {
  try {
    const { user, token } = await userService.registerUser(req.body);

    sendWelcomeEmail(user.email, user.name).catch((error) => {
      console.error('Welcome email dispatch failed:', error.message);
    });

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt
    };
    res.status(201).json({ success: true, user: safeUser, token });
  } catch (error) {
    res.status(error.statusCode || 400).json({ success: false, message: error.message || 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  try {
    const result = await userService.loginUser(req.body);
    const safeUser = {
      _id: result.user._id,
      name: result.user.name,
      email: result.user.email,
      phone: result.user.phone,
      role: result.user.role,
      createdAt: result.user.createdAt
    };
    res.json({ success: true, user: safeUser, token: result.token });
  } catch (error) {
    res.status(error.statusCode || 401).json({ success: false, message: error.message || 'Login failed' });
  }
};

exports.getProfile = async (req, res) => {
  const profileId = req.params.id || req.user?.id;
  const user = await userService.getUserById(profileId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt
  };

  return res.json({ success: true, user: safeUser });
};

exports.updateProfile = async (req, res) => {
  try {
    const updatedUser = await userService.updateUserProfile(req.user?.id, req.body || {});

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const safeUser = {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      createdAt: updatedUser.createdAt
    };

    return res.json({ success: true, user: safeUser });
  } catch (error) {
    return res.status(error.statusCode || 400).json({ success: false, message: error.message || 'Unable to update profile' });
  }
};

exports.promoteToAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const promotedUser = await userService.promoteToAdmin(id);

    const safeUser = {
      _id: promotedUser._id,
      name: promotedUser.name,
      email: promotedUser.email,
      phone: promotedUser.phone,
      role: promotedUser.role,
      createdAt: promotedUser.createdAt
    };

    return res.json({ success: true, message: 'User promoted to admin successfully', user: safeUser });
  } catch (error) {
    return res.status(error.statusCode || 400).json({ success: false, message: error.message || 'Unable to promote user' });
  }
};
