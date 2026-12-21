import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { tokenStore } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext({
  socket: null,
  connected: false,
  onlineStats: { total: 0, students: 0, teachers: 0 },
});

/** Connects the authenticated user to the Socket.IO server and exposes live connection state. */
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineStats, setOnlineStats] = useState({ total: 0, students: 0, teachers: 0 });

  useEffect(() => {
    const token = tokenStore.get();
    if (!user || !token) {
      setSocket(null);
      setConnected(false);
      setOnlineStats({ total: 0, students: 0, teachers: 0 });
      return undefined;
    }

    const client = io({
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    client.on('connect', () => setConnected(true));
    client.on('disconnect', () => setConnected(false));
    client.on('connect_error', () => setConnected(false));
    client.on('online:users', (stats) => {
      if (stats) setOnlineStats(stats);
    });

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [user]);

  const value = useMemo(
    () => ({ socket, connected, onlineStats }),
    [socket, connected, onlineStats]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
