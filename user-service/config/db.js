const mongoose = require('mongoose');

module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('User Service DB connected');
  } catch (error) {
    console.error('User Service DB connection error:', error.message);
  }
};
