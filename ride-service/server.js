const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const rideRoutes = require('./routes/rideRoutes');
const adminRoutes = require('./routes/adminRoutes');
const connectDB = require('./config/db');
const registerRideSocket = require('./sockets/rideSocket');
const { setSocketIO } = require('./services/socketEmitService');
const driverAssignmentService = require('./services/driverAssignmentService');
const rideLifecycleService = require('./services/rideLifecycleService');

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
// JSON parse error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  }
  next(err);
});
app.use('/api/rides', rideRoutes);
app.use('/api/admin', adminRoutes);

registerRideSocket(io);
setSocketIO(io);

const startServer = async () => {
  await connectDB();

  try {
    await driverAssignmentService.seedDriversIfEmpty();
    await driverAssignmentService.reconcileDriverAvailability();
    rideLifecycleService.startScheduler();
  } catch (error) {
    console.error('Driver seed/scheduler initialization failed:', error.message);
  }

  const port = process.env.PORT || 4002;
  server.listen(port, () => {
    console.log(`Ride service running on port ${port}`);
  });
};

startServer();
