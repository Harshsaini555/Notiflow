'use client';
import React from 'react';
import { RefreshCw, ChevronLeft, ChevronRight, ArrowUp } from 'lucide-react';
import { Notification } from '@/types/notification';
import { NotificationRow } from './NotificationRow';
import { groupByDate } from '@/lib/utils/time';
import { Button } from '@/components/ui/Button';

interface NotificationListProps {
  notifications: Notification[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  selectedIds: Set<string>;
  focusedId: string | null;
  onToggleSelect: (id: string) => void;
  onSelectNotification: (id: string) => void;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
  onDelete: (id: string) => void;
  onRetry: () => void;
  onPageChange: (p: number) => void;
  pendingCount: number;
  onShowPending: () => void;
}

function SkeletonRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 16px', height: '44px', borderBottom: '1px solid var(--border-muted)' }}>
      <div style={{ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: 'var(--bg-tertiary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ flex: 1, height: '12px', borderRadius: '4px', backgroundColor: 'var(--bg-tertiary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ width: '60px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--bg-tertiary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ width: '48px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--bg-tertiary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
  );
}

export function NotificationList({
  notifications,
  total,
  page,
  totalPages,
  isLoading,
  error,
  selectedIds,
  focusedId,
  onToggleSelect,
  onSelectNotification,
  onMarkRead,
  onMarkUnread,
  onDelete,
  onRetry,
  onPageChange,
  pendingCount,
  onShowPending,
}: NotificationListProps) {

  if (isLoading) {
    return (
      <div style={{ flex: 1, overflow: 'auto' }}>
        {[...Array(8)].map((_, i) => <SkeletonRow key={i} />)}
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: 'var(--text-secondary)', padding: '40px' }}>
        <p style={{ fontSize: '14px', color: 'var(--danger)' }}>{error}</p>
        <Button variant="secondary" size="sm" icon={<RefreshCw size={12} />} onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (!notifications.length) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--text-muted)', padding: '40px' }}>
        <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>No notifications</p>
        <p style={{ fontSize: '12px' }}>Nothing here yet.</p>
      </div>
    );
  }

  const groups = groupByDate(notifications);

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Pending WS banner */}
      {pendingCount > 0 && (
        <button
          onClick={onShowPending}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            padding: '6px', fontSize: '12px', fontWeight: 600,
            backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)',
            border: 'none', borderBottom: '1px solid var(--border-default)', cursor: 'pointer', width: '100%',
          }}
        >
          <ArrowUp size={12} />
          {pendingCount} new notification{pendingCount > 1 ? 's' : ''} — click to show
        </button>
      )}

      {/* Grouped rows */}
      {Array.from(groups.entries()).map(([label, items]) => (
        <div key={label}>
          <div
            style={{
              padding: '6px 16px 4px',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              backgroundColor: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border-muted)',
              borderTop: '1px solid var(--border-muted)',
            }}
          >
            {label}
          </div>
          {(items as Notification[]).map(n => (
            <NotificationRow
              key={n.id}
              notification={n}
              isSelected={selectedIds.has(n.id)}
              isFocused={focusedId === n.id}
              onToggleSelect={onToggleSelect}
              onMarkRead={onMarkRead}
              onMarkUnread={onMarkUnread}
              onDelete={onDelete}
              onSelect={onSelectNotification}
            />
          ))}
        </div>
      ))}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 16px', borderTop: '1px solid var(--border-default)',
            fontSize: '12px', color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <span>Page {page} of {totalPages} · {total} total</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)} icon={<ChevronLeft size={12} />}>
              Prev
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} icon={<ChevronRight size={12} />}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
