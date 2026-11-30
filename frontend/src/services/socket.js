import { io } from 'socket.io-client';

// Dynamically use current hostname so mobile devices accessing via Wi-Fi IP (e.g. 192.168.x.x) connect seamlessly
const currentHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || `http://${currentHost}:5000`;

let socket = null;

export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('[Socket Connected to Backend]:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('[Socket Disconnected]');
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export default getSocket;
