module.exports = function registerLocationSocket(io) {
  io.on('connection', (socket) => {
    console.log('Location socket connected:', socket.id);

    socket.on('location:update', (payload) => {
      io.emit('location:changed', payload);
    });

    socket.on('disconnect', () => {
      console.log('Location socket disconnected:', socket.id);
    });
  });
};
