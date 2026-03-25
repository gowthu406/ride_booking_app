const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const notificationRoutes = require('./routes/notificationRoutes');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/notifications', notificationRoutes);

const port = process.env.PORT || 4005;
app.listen(port, () => {
  console.log(`Notification service running on port ${port}`);
});
