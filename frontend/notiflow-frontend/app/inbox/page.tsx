'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useKeyboard } from '@/hooks/useKeyboard';
import { notificationsApi } from '@/lib/api/notifications';
import { AppShell } from '@/components/layout/AppShell';
import { FilterBar } from '@/components/inbox/FilterBar';
import { BulkActionsBar } from '@/components/inbox/BulkActionsBar';
import { NotificationList } from '@/components/inbox/NotificationList';
import { NotificationDetail } from '@/components/inbox/NotificationDetail';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { NotificationFilters, Notification } from '@/types/notification';

function InboxContent() {
  const router = useRouter();
  const { user, logout, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [filters, setFilters] = useState<NotificationFilters>({
    status: 'all',
    type: 'all',
    search: '',
    sort: 'newest',
  });

  const [selectedDetail, setSelectedDetail] = useState<Notification | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const focusedIndexRef = useRef<number>(-1);

  const {
    notifications,
    total,
    page,
    totalPages,
    isLoading,
    error,
    unreadCount,
    selectedIds,
    wsConnected,
    pendingCount,
    retry,
    setPage,
    markRead,
    markUnread,
    markAllRead,
    bulkAction,
    toggleSelect,
    selectAll,
    clearSelection,
    refresh,
    showPending,
  } = useNotifications(filters);

  // Auth guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/login'); return; }
    if (user.role === 'ADMIN') { router.replace('/admin'); }
  }, [user, authLoading, router]);

  // Keyboard navigation
  const handleKeyDown = useCallback(() => {
    const idx = Math.min(focusedIndexRef.current + 1, notifications.length - 1);
    focusedIndexRef.current = idx;
    setFocusedId(notifications[idx]?.id ?? null);
  }, [notifications]);

  const handleKeyUp = useCallback(() => {
    const idx = Math.max(focusedIndexRef.current - 1, 0);
    focusedIndexRef.current = idx;
    setFocusedId(notifications[idx]?.id ?? null);
  }, [notifications]);

  const handleKeyRead = useCallback(() => {
    if (!focusedId) return;
    const n = notifications.find(x => x.id === focusedId);
    if (!n) return;
    if (n.status === 'UNREAD') markRead(focusedId).then(() => toast('Marked as read', 'success'));
    else markUnread(focusedId).then(() => toast('Marked as unread', 'info'));
  }, [focusedId, notifications, markRead, markUnread, toast]);

  useKeyboard({
    onDown: handleKeyDown,
    onUp: handleKeyUp,
    onRead: handleKeyRead,
    onSelectAll: selectAll,
    onEscape: () => { setSelectedDetail(null); clearSelection(); },
  });

  const handleMarkRead = async (id: string) => {
    await markRead(id);
    if (selectedDetail?.id === id) setSelectedDetail(prev => prev ? { ...prev, status: 'READ' } : null);
    toast('Marked as read', 'success');
  };

  const handleMarkUnread = async (id: string) => {
    await markUnread(id);
    if (selectedDetail?.id === id) setSelectedDetail(prev => prev ? { ...prev, status: 'UNREAD' } : null);
    toast('Marked as unread', 'info');
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
    toast('All notifications marked as read', 'success');
  };

  const handleBulkDelete = async () => {
    await bulkAction('delete');
    setSelectedDetail(null);
    toast(`Deleted ${selectedIds.size} notification(s)`, 'success');
  };

  if (authLoading) return null;
  if (!user) return null;

  return (
    <AppShell
      unreadCount={unreadCount}
      userEmail={user.email}
      userRole={user.role}
      onLogout={logout}
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 48px)' }}>
        {/* Inbox header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px 10px',
            borderBottom: '1px solid var(--border-default)',
            backgroundColor: 'var(--bg-primary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span
                style={{
                  fontSize: '11px', fontWeight: 700, backgroundColor: 'var(--accent)',
                  color: '#fff', borderRadius: '10px', padding: '1px 7px',
                }}
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* WS status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: wsConnected ? 'var(--success)' : 'var(--text-muted)' }}>
              {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
              <span>{wsConnected ? 'Live' : 'Offline'}</span>
            </div>
          </div>
        </div>

        {/* Filter / Bulk bar */}
        {selectedIds.size > 0 ? (
          <BulkActionsBar
            selectedCount={selectedIds.size}
            totalCount={notifications.length}
            onMarkRead={() => bulkAction('read').then(() => toast('Marked as read', 'success'))}
            onMarkUnread={() => bulkAction('unread').then(() => toast('Marked as unread', 'info'))}
            onDelete={handleBulkDelete}
            onSelectAll={selectAll}
            onClear={clearSelection}
          />
        ) : (
          <FilterBar
            filters={filters}
            unreadCount={unreadCount}
            onChange={setFilters}
            onMarkAllRead={handleMarkAllRead}
          />
        )}

        {/* Main content */}
        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <NotificationList
            notifications={notifications}
            total={total}
            page={page}
            totalPages={totalPages}
            isLoading={isLoading}
            error={error}
            selectedIds={selectedIds}
            focusedId={focusedId}
            onToggleSelect={toggleSelect}
            onSelectNotification={id => {
              const n = notifications.find(x => x.id === id);
              setSelectedDetail(n ?? null);
              if (n?.status === 'UNREAD') markRead(id);
            }}
            onMarkRead={handleMarkRead}
            onMarkUnread={handleMarkUnread}
            onDelete={async (id) => {
              await notificationsApi.bulkAction([id], 'delete');
              refresh();
              if (selectedDetail?.id === id) setSelectedDetail(null);
              toast('Notification deleted', 'info');
            }}
            onRetry={retry}
            onPageChange={setPage}
            pendingCount={pendingCount}
            onShowPending={showPending}
          />

          {/* Detail panel — hidden on small screens */}
          <div style={{ display: 'flex' }} className="hidden lg:flex">
            <NotificationDetail
              notification={selectedDetail}
              onClose={() => setSelectedDetail(null)}
              onMarkRead={handleMarkRead}
              onMarkUnread={handleMarkUnread}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function InboxPage() {
  return (
    <ToastProvider>
      <InboxContent />
    </ToastProvider>
  );
}
