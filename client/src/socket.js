import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (socket) {
    socket.disconnect();
  }
  
  socket = io('/', {
    transports: ['websocket'], // إجبار WebSocket لتخطي مشاكل Render
    reconnection: true,           // تفعيل إعادة الاتصال التلقائي
    reconnectionAttempts: 20,     // عدد المحاولات
    reconnectionDelay: 2000,      // وقت الانتظار بين كل محاولة
    timeout: 20000,               // مهلة الاتصال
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