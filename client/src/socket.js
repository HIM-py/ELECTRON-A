import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  // إذا كان هناك اتصال سابق، نقوم بقطعه أولاً لضمان عدم التداخل
  if (socket) {
    socket.disconnect();
  }
  
  // إنشاء اتصال جديد ونظيف
  socket = io('/', {
    autoConnect: true,
    transports: ['websocket', 'polling'],
    forceNew: true // إجبار المتصفح على إنشاء اتصال جديد ونظيف
  });
  
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}