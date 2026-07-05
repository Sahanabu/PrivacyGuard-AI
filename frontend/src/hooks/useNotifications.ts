'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/context/AuthContext';
import { notificationService, Notification } from '@/services/notification.service';

const SOCKET_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

const isValidObjectId = (value: string) => /^[a-fA-F0-9]{24}$/.test(value);



export function useNotifications() {
  const { token, user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data.data);
      setUnreadCount(res.data.unreadCount);
    } catch {
      // silent
    }
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;

    fetchNotifications();

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('privacy_alert', (alert: Notification) => {
      const nextNotification: Notification = {
        ...alert,
        _id: alert._id || `local-${Date.now()}`,
        read: false,
      };

      setNotifications((prev) => [nextNotification, ...prev]);
      setUnreadCount((c) => c + 1);
    });


    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [token, user, fetchNotifications]);

  const markAsRead = async (id: string) => {
    // Prevent invalid ids (e.g. non-ObjectId strings) from hitting the backend.
    // This avoids Mongoose cast errors that can surface as 400 responses.
    if (!isValidObjectId(id)) {
      // Fallback: refresh instead of marking an invalid local item.
      fetchNotifications();
      return;
    }

    await notificationService.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };


  const markAllAsRead = async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return { notifications, unreadCount, markAsRead, markAllAsRead, refresh: fetchNotifications };
}
