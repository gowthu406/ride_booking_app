const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const signToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET || 'ride-booking-secret',
    { expiresIn: '7d' }
  );

exports.registerUser = async (payload) => {
  const normalizedEmail = String(payload.email || '').trim().toLowerCase();
  const normalizedPhone = String(payload.phone || '').replace(/\D/g, '').slice(0, 10);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    const err = new Error('Invalid email address');
    err.statusCode = 400;
    throw err;
  }

  if (!/^\d{10}$/.test(normalizedPhone)) {
    const err = new Error('Phone number must be exactly 10 digits');
    err.statusCode = 400;
    throw err;
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const user = await User.create({
    ...payload,
    email: normalizedEmail,
    phone: normalizedPhone,
    password: hashedPassword
  });
  const token = signToken(user);

  return { user, token };
};

exports.loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isPasswordValid = await bcrypt.compare(password || '', user.password);
  if (!isPasswordValid) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken(user);
  return { user, token };
};

exports.getUserById = async (id) => User.findById(id);

exports.promoteToAdmin = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  user.role = 'admin';
  await user.save();

  return user;
};

exports.updateUserProfile = async (userId, payload) => {
  const updates = {};

  if (typeof payload.name === 'string') {
    const name = payload.name.trim();
    if (!name) {
      const err = new Error('Name cannot be empty');
      err.statusCode = 400;
      throw err;
    }
    updates.name = name;
  }

  if (typeof payload.email === 'string') {
    const email = payload.email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const err = new Error('Invalid email address');
      err.statusCode = 400;
      throw err;
    }

    const existing = await User.findOne({ email, _id: { $ne: userId } });
    if (existing) {
      const err = new Error('Email already in use');
      err.statusCode = 409;
      throw err;
    }

    updates.email = email;
  }

  if (payload.phone !== undefined) {
    const phone = String(payload.phone || '').replace(/\D/g, '').slice(0, 10);
    if (!/^\d{10}$/.test(phone)) {
      const err = new Error('Phone number must be exactly 10 digits');
      err.statusCode = 400;
      throw err;
    }
    updates.phone = phone;
  }

  if (Object.keys(updates).length === 0) {
    const err = new Error('No profile fields to update');
    err.statusCode = 400;
    throw err;
  }

  const updated = await User.findByIdAndUpdate(userId, updates, { new: true });
  return updated;
};

exports.seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'System Admin',
        email: 'admin@ridebooking.com',
        phone: '0000000000',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Seeded default admin user: admin@ridebooking.com / admin123');
    }
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
  }
};
