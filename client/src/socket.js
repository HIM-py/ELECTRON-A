import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (socket) {
    socket.disconnect();
  }
  
  socket = io('/', {
    transports: ['polling', 'websocket'], // Polling أولاً (أكثر استقراراً في Render)
    reconnection: true,
    reconnectionAttempts: 30,
    reconnectionDelay: 1000,
    timeout: 30000,
    forceNew: true
  });
  
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}