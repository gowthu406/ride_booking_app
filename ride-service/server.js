const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const rideRoutes = require('./routes/rideRoutes');
const connectDB = require('./config/db');
const registerRideSocket = require('./sockets/rideSocket');
const { setSocketIO } = require('./services/socketEmitService');
const driverAssignmentService = require('./services/driverAssignmentService');
const rideLifecycleService = require('./services/rideLifecycleService');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/api/rides', rideRoutes);

registerRideSocket(io);
setSocketIO(io);

driverAssignmentService
  .seedDriversIfEmpty()
  .then(() => driverAssignmentService.reconcileDriverAvailability())
  .then(() => {
    rideLifecycleService.startScheduler();
  })
  .catch((error) => {
    console.error('Driver seed/scheduler initialization failed:', error.message);
  });

const port = process.env.PORT || 4002;
server.listen(port, () => {
  console.log(`Ride service running on port ${port}`);
});
