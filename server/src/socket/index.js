// Socket.IO server: authenticates users via JWT and broadcasts real-time quiz & attempt updates.
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

let io = null;

function broadcastOnlineStats() {
  if (!io) return;
  const sockets = [...io.sockets.sockets.values()];
  const uniqueUsers = new Map();
  for (const s of sockets) {
    if (s.user) uniqueUsers.set(s.user.id, s.user.role);
  }
  const roles = [...uniqueUsers.values()];
  io.emit('online:users', {
    total: roles.length,
    students: roles.filter((r) => r === 'student').length,
    teachers: roles.filter((r) => r === 'teacher').length,
  });
}

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.use(async (socket, next) => {
    try {
      const authHeader = socket.handshake.headers?.authorization || '';
      const headerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      const token = socket.handshake.auth?.token || headerToken;
      if (!token) return next(new Error('Authentication required'));

      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.id);
      if (!user) return next(new Error('Account no longer exists'));

      socket.user = {
        id: String(user._id),
        name: user.name,
        role: user.role,
      };
      next();
    } catch {
      next(new Error('Invalid or expired socket token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, name, role } = socket.user;
    socket.join(`role:${role}`);
    socket.join(`user:${id}`);

    console.log(`Socket connected: ${name} (${role}) [${socket.id}]`);
    socket.emit('socket:ready', { socketId: socket.id, user: socket.user });
    broadcastOnlineStats();

    socket.on('ping', (cb) => {
      if (typeof cb === 'function') cb({ ok: true, timestamp: Date.now() });
    });

    socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected: ${name} (${role}) [${reason}]`);
      broadcastOnlineStats();
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function emitToRole(role, event, payload) {
  io?.to(`role:${role}`).emit(event, payload);
}

export function emitAll(event, payload) {
  io?.emit(event, payload);
}
