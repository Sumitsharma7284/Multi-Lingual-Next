import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://127.0.0.1:5000';
    const token = typeof window !== 'undefined' ? localStorage.getItem('gov_order_token') : null;

    socket = io(SOCKET_URL, {
      auth: { token },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected to real-time server:', socket?.id);
    });

    socket.on('disconnect', () => {
      console.log('[Socket.IO] Disconnected from real-time server');
    });
  }

  return socket;
};

export const joinTrackingRoom = (referenceNo: string) => {
  const s = getSocket();
  s.emit('join:track', referenceNo);
};

export const leaveTrackingRoom = (referenceNo: string) => {
  const s = getSocket();
  s.emit('leave:track', referenceNo);
};
