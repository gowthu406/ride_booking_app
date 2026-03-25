const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
app.use(cors());

// Custom JSON parser with error handling
app.use(express.json({
  limit: '10mb',
  strict: true,
  type: ['application/json', 'application/json; charset=utf-8']
}));

// Error handling middleware for JSON parse errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  next(err);
});

app.use('/api/payments', paymentRoutes);

const port = process.env.PORT || 4004;
app.listen(port, () => {
  console.log(`Payment service running on port ${port}`);
});
