const mongoose = require('mongoose');

module.exports = async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/ride_service';
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('[User Service] DB connected to', uri);
  } catch (error) {
    console.error('[User Service] DB connection error:', error && error.message ? error.message : error);
    // Exit so supervisor (nodemon) shows the failure and you can fix the env/DB
    process.exit(1);
  }
};
