import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';
import { useAuth } from './AuthContext';

const LiveContext = createContext(null);
export const useLive = () => useContext(LiveContext);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

// Notifications + live updates.
// With VITE_SOCKET_URL set: JWT-authenticated Socket.IO pushes events instantly.
// Without it (e.g. Vercel): the same data is fetched by polling every 20 s.
export function LiveProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [tick, setTick] = useState(0);            // pages add `tick` to their effect deps to refetch
  const [connected, setConnected] = useState(false);
  const [toast, setToast] = useState(null);
  const socketRef = useRef(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const fetchNotifications = useCallback(async (announce) => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications((prev) => {
        if (announce && prev.length && data.notifications[0] && data.notifications[0]._id !== prev[0]?._id) {
          showToast(`${data.notifications[0].title}: ${data.notifications[0].message}`);
          setTick((t) => t + 1);
        }
        return data.notifications;
      });
      setUnread(data.unread);
    } catch { /* ignore: next poll will retry */ }
  }, [showToast]);

  useEffect(() => {
    if (!user) { setNotifications([]); setUnread(0); return undefined; }
    fetchNotifications(false);

    let socket;
    if (SOCKET_URL) {
      socket = io(SOCKET_URL, { auth: { token: localStorage.getItem('sahulat_token') }, transports: ['websocket', 'polling'] });
      socketRef.current = socket;
      socket.on('connect', () => setConnected(true));
      socket.on('disconnect', () => setConnected(false));
      socket.on('notification', (n) => {
        setNotifications((p) => [n, ...p]); setUnread((u) => u + 1); showToast(`${n.title}: ${n.message}`); setTick((t) => t + 1);
      });
      ['booking:updated', 'booking:created', 'provider:applied'].forEach((e) => socket.on(e, () => setTick((t) => t + 1)));
    }
    // Polling fallback: runs only while the socket is not connected.
    const poll = setInterval(() => { if (!socket?.connected) { fetchNotifications(true); setTick((t) => t + 1); } }, 20000);
    return () => { clearInterval(poll); socket?.disconnect(); setConnected(false); };
  }, [user, fetchNotifications, showToast]);

  const markAllRead = async () => { await api.patch('/notifications/read-all'); setUnread(0); setNotifications((p) => p.map((n) => ({ ...n, read: true }))); };
  const markRead = async (id) => { await api.patch(`/notifications/${id}/read`); setUnread((u) => Math.max(0, u - 1)); setNotifications((p) => p.map((n) => (n._id === id ? { ...n, read: true } : n))); };

  return (
    <LiveContext.Provider value={{ notifications, unread, tick, connected, markAllRead, markRead, showToast }}>
      {children}
      {toast && (
        <div role="status" className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lg ${toast.type === 'error' ? 'bg-red-700' : toast.type === 'success' ? 'bg-brand' : 'bg-ink'}`}>
          {toast.message}
        </div>
      )}
    </LiveContext.Provider>
  );
}
