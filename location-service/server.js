const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const locationRoutes = require('./routes/locationRoutes');
const registerLocationSocket = require('./sockets/locationSocket');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/api/locations', locationRoutes);

registerLocationSocket(io);

const port = process.env.PORT || 4003;
server.listen(port, () => {
  console.log(`Location service running on port ${port}`);
});
