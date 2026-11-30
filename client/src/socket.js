import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (socket) {
    socket.disconnect();
  }
  
  socket = io('/', {
    autoConnect: true,
    transports: ['websocket', 'polling'],
    reconnection: true,           // تفعيل إعادة الاتصال التلقائي
    reconnectionAttempts: 10,     // عدد المحاولات
    reconnectionDelay: 1000,      // وقت الانتظار بين كل محاولة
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