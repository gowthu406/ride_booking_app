import { io } from 'socket.io-client';
import { RIDE_SOCKET_URL } from '../utils/constants';

let socket;

export const connectSocket = () => {
  if (!socket) {
    socket = io(RIDE_SOCKET_URL, { transports: ['websocket', 'polling'] });
  }
  return socket;
};

export const getSocket = () => socket;

export const onRideStatus = (handler) => {
  const activeSocket = connectSocket();
  activeSocket.on('ride:status', handler);
  return () => activeSocket.off('ride:status', handler);
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  connectSocket,
  getSocket,
  onRideStatus,
  disconnectSocket,
};
