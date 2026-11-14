'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { notificationsApi } from '@/lib/api/notifications';
import { webSocketClient } from '@/lib/websocket/socket';
import { Notification, NotificationFilters } from '@/types/notification';

const PAGE_SIZE = 20;

export function useNotifications(filters: NotificationFilters) {
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPageState] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [wsConnected, setWsConnected] = useState(false);
  const [pendingNotifications, setPendingNotifications] = useState<Notification[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const fetchPage = useCallback(async (p: number, silent = false) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    if (!silent) setIsLoading(true);
    setError(null);

    try {
      const result = await notificationsApi.getNotifications(p, PAGE_SIZE, abortRef.current.signal);
      setAllNotifications(result.data);
      setTotal(result.total);
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const result = await notificationsApi.getUnreadCount();
      setUnreadCount(result.count);
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => {
    fetchPage(page);
    fetchUnreadCount();
  }, [page, fetchPage, fetchUnreadCount]);

  // WebSocket
  useEffect(() => {
    const handleMessage = (notification: Notification) => {
      setWsConnected(true);
      setPendingNotifications(prev => {
        if (prev.some(n => n.id === notification.id)) return prev;
        return [notification, ...prev];
      });
      setUnreadCount(c => c + 1);
    };

    const handleReconnect = () => {
      fetchPage(1, true);
      fetchUnreadCount();
    };

    webSocketClient.connect(handleMessage, handleReconnect);

    const checkConnection = setInterval(() => {
      setWsConnected(webSocketClient.isConnected);
    }, 3000);

    return () => {
      webSocketClient.disconnect();
      clearInterval(checkConnection);
    };
  }, [fetchPage, fetchUnreadCount]);

  // Apply client-side filters
  const filtered = allNotifications.filter(n => {
    if (filters.status === 'unread' && n.status !== 'UNREAD') return false;
    if (filters.status === 'read' && n.status !== 'READ') return false;
    if (filters.type !== 'all' && n.type !== filters.type) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const msg = (n.payload.message || '').toLowerCase();
      const type = n.type.toLowerCase();
      if (!msg.includes(q) && !type.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();
    return filters.sort === 'oldest' ? aTime - bTime : bTime - aTime;
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Optimistic update helpers
  const updateLocal = (id: string, patch: Partial<Notification>) => {
    setAllNotifications(prev => prev.map(n => n.id === id ? { ...n, ...patch } : n));
  };

  const markRead = useCallback(async (id: string) => {
    const prev = allNotifications.find(n => n.id === id);
    updateLocal(id, { status: 'READ' });
    setUnreadCount(c => Math.max(0, c - 1));
    try {
      await notificationsApi.markRead(id, 'READ');
    } catch {
      if (prev) updateLocal(id, { status: prev.status });
      setUnreadCount(c => c + 1);
    }
  }, [allNotifications]);

  const markUnread = useCallback(async (id: string) => {
    const prev = allNotifications.find(n => n.id === id);
    updateLocal(id, { status: 'UNREAD' });
    setUnreadCount(c => c + 1);
    try {
      await notificationsApi.markRead(id, 'UNREAD');
    } catch {
      if (prev) updateLocal(id, { status: prev.status });
      setUnreadCount(c => Math.max(0, c - 1));
    }
  }, [allNotifications]);

  const markAllRead = useCallback(async () => {
    const prev = [...allNotifications];
    setAllNotifications(all => all.map(n => ({ ...n, status: 'READ' as const })));
    setUnreadCount(0);
    try {
      await notificationsApi.markAllRead();
    } catch {
      setAllNotifications(prev);
      fetchUnreadCount();
    }
  }, [allNotifications, fetchUnreadCount]);

  const bulkAction = useCallback(async (action: 'read' | 'unread' | 'delete') => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;

    const prevAll = [...allNotifications];
    if (action === 'delete') {
      setAllNotifications(all => all.filter(n => !selectedIds.has(n.id)));
      setTotal(t => Math.max(0, t - ids.length));
    } else {
      const status = action === 'read' ? 'READ' as const : 'UNREAD' as const;
      setAllNotifications(all => all.map(n => selectedIds.has(n.id) ? { ...n, status } : n));
    }
    setSelectedIds(new Set());

    try {
      await notificationsApi.bulkAction(ids, action);
      fetchUnreadCount();
    } catch {
      setAllNotifications(prevAll);
      fetchUnreadCount();
    }
  }, [selectedIds, allNotifications, fetchUnreadCount]);

  const deleteAll = useCallback(async () => {
    const prev = [...allNotifications];
    setAllNotifications([]);
    setTotal(0);
    setUnreadCount(0);
    try {
      await notificationsApi.deleteAll();
    } catch {
      setAllNotifications(prev);
      fetchUnreadCount();
    }
  }, [allNotifications, fetchUnreadCount]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(sorted.map(n => n.id)));
  const clearSelection = () => setSelectedIds(new Set());

  const showPending = useCallback(() => {
    setAllNotifications(prev => {
      const existingIds = new Set(prev.map(n => n.id));
      const newOnes = pendingNotifications.filter(n => !existingIds.has(n.id));
      return [...newOnes, ...prev];
    });
    setTotal(t => t + pendingNotifications.length);
    setPendingNotifications([]);
  }, [pendingNotifications]);

  const setPage = (p: number) => {
    setPageState(p);
    setSelectedIds(new Set());
  };

  return {
    notifications: sorted,
    total,
    page,
    totalPages,
    isLoading,
    error,
    unreadCount,
    selectedIds,
    wsConnected,
    pendingCount: pendingNotifications.length,
    retry: () => fetchPage(page),
    setPage,
    markRead,
    markUnread,
    markAllRead,
    bulkAction,
    deleteAll,
    toggleSelect,
    selectAll,
    clearSelection,
    refresh: () => { fetchPage(page); fetchUnreadCount(); },
    showPending,
  };
}
