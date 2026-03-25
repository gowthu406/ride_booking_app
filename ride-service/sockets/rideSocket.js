module.exports = function registerRideSocket(io) {
  io.on('connection', (socket) => {
    console.log('Ride socket connected:', socket.id);

    socket.on('ride:update', (payload) => {
      io.emit('ride:status', payload);
    });

    socket.on('disconnect', () => {
      console.log('Ride socket disconnected:', socket.id);
    });
  });
};
