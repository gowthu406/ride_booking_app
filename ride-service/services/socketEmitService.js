let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const emitRideStatus = (payload) => {
  if (!ioInstance) return;
  ioInstance.emit('ride:status', payload);
};

module.exports = {
  setSocketIO,
  emitRideStatus
};
