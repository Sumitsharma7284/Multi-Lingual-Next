import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyToken } from '../utils/jwt';
import { IUserTokenPayload } from '../types';

let io: SocketIOServer | null = null;

export const initSocketIO = (httpServer: HTTPServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*', // Allow frontend client
      methods: ['GET', 'POST']
    }
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (token) {
      try {
        const decoded = verifyToken(token);
        (socket as any).user = decoded;
      } catch (err) {
        // Allow unauthenticated connection for public tracking room
      }
    }
    next();
  });

  io.on('connection', (socket: Socket) => {
    const user: IUserTokenPayload | undefined = (socket as any).user;
    
    // Join public updates room
    socket.join('public-room');

    if (user) {
      // Join user specific room
      socket.join(`user:${user.id}`);
      
      // Join role specific room
      socket.join(`role:${user.role}`);

      // Join department room if assigned
      if (user.department) {
        socket.join(`dept:${user.department}`);
      }

      console.log(`[Socket] User ${user.email} (${user.role}) connected: ${socket.id}`);
    } else {
      console.log(`[Socket] Public citizen connected: ${socket.id}`);
    }

    // Join tracking room for specific document
    socket.on('join:track', (refNo: string) => {
      if (refNo) {
        socket.join(`track:${refNo}`);
      }
    });

    socket.on('leave:track', (refNo: string) => {
      if (refNo) {
        socket.leave(`track:${refNo}`);
      }
    });

    socket.on('disconnect', () => {
      // Disconnected
    });
  });

  return io;
};

export const getIO = (): SocketIOServer | null => io;

export const emitToUser = (userId: string, event: string, data: any): void => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const emitToRole = (role: string, event: string, data: any): void => {
  if (io) {
    io.to(`role:${role}`).emit(event, data);
  }
};

export const emitToDepartment = (deptId: string, event: string, data: any): void => {
  if (io) {
    io.to(`dept:${deptId}`).emit(event, data);
  }
};

export const emitPublic = (event: string, data: any): void => {
  if (io) {
    io.to('public-room').emit(event, data);
  }
};

export const emitToTracking = (refNo: string, event: string, data: any): void => {
  if (io) {
    io.to(`track:${refNo}`).emit(event, data);
  }
};
