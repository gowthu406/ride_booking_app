const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const connectDB = require('./config/db');
const userService = require('./services/userService');

dotenv.config();
connectDB().then(() => {
  userService.seedAdmin();
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb', verify: (req, res, buf) => { req.rawBody = buf && buf.toString(); } }));

// Temporary: log raw request body for debugging malformed JSON issues
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    try {
      console.log('[user-service] RAW BODY:', req.rawBody);
    } catch (e) {
      console.error('[user-service] raw body log error', e && e.message);
    }
  }
  next();
});

// JSON parse error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  }
  next(err);
});
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

const port = process.env.PORT || 4001;
app.listen(port, () => {
  console.log(`User service running on port ${port}`);
});
