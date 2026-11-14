'use client';
import React from 'react';
import { X, AlertCircle, Sparkles, Wrench, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { Notification, NotificationType } from '@/types/notification';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatFullDate } from '@/lib/utils/time';

const typeIcon: Record<NotificationType, React.ReactNode> = {
  SYSTEM_ALERT: <AlertCircle size={16} />,
  FEATURE_ANNOUNCEMENT: <Sparkles size={16} />,
  MAINTENANCE_NOTICE: <Wrench size={16} />,
  SERVICE_OUTAGE: <AlertTriangle size={16} />,
};

const typeLabel: Record<NotificationType, string> = {
  SYSTEM_ALERT: 'System Alert',
  FEATURE_ANNOUNCEMENT: 'Announcement',
  MAINTENANCE_NOTICE: 'Maintenance',
  SERVICE_OUTAGE: 'Service Outage',
};

interface NotificationDetailProps {
  notification: Notification | null;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
}

export function NotificationDetail({ notification, onClose, onMarkRead, onMarkUnread }: NotificationDetailProps) {
  if (!notification) {
    return (
      <div
        style={{
          width: '340px',
          borderLeft: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          fontSize: '13px',
          flexShrink: 0,
        }}
      >
        Select a notification to view details
      </div>
    );
  }

  const isUnread = notification.status === 'UNREAD';
  const priority = notification.payload.priority;

  return (
    <div
      style={{
        width: '340px',
        flexShrink: 0,
        borderLeft: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-muted)',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
          {typeIcon[notification.type]}
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {typeLabel[notification.type]}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button
            variant="ghost"
            size="sm"
            icon={isUnread ? <Eye size={12} /> : <EyeOff size={12} />}
            onClick={() => isUnread ? onMarkRead(notification.id) : onMarkUnread(notification.id)}
          >
            {isUnread ? 'Mark read' : 'Mark unread'}
          </Button>
          <button
            onClick={onClose}
            style={{
              width: '24px', height: '24px', border: 'none', background: 'none',
              cursor: 'pointer', color: 'var(--text-muted)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', borderRadius: '4px',
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px', flex: 1, overflow: 'auto' }}>
        {/* Badges */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
          {isUnread && <Badge variant="unread">Unread</Badge>}
          {priority && (
            <Badge
              variant={
                priority === 'CRITICAL' ? 'danger'
                : priority === 'HIGH' ? 'warning'
                : priority === 'MEDIUM' ? 'default'
                : 'muted'
              }
            >
              {priority}
            </Badge>
          )}
        </div>

        {/* Message */}
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-primary)',
            lineHeight: 1.6,
            margin: '0 0 16px 0',
            wordBreak: 'break-word',
          }}
        >
          {notification.payload.message}
        </p>

        {/* Metadata table */}
        <div
          style={{
            border: '1px solid var(--border-muted)',
            borderRadius: '6px',
            overflow: 'hidden',
            fontSize: '12px',
          }}
        >
          <Row label="Received" value={formatFullDate(notification.createdAt)} />
          {notification.payload.source && <Row label="Source" value={notification.payload.source} />}
          {notification.readAt && <Row label="Read at" value={formatFullDate(notification.readAt)} />}
          <Row label="ID" value={notification.id} mono />

          {notification.payload.metadata && Object.entries(notification.payload.metadata).map(([k, v]) => (
            <Row key={k} label={k} value={String(v)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-muted)',
        padding: '6px 10px',
        gap: '12px',
      }}
    >
      <span style={{ color: 'var(--text-muted)', width: '72px', flexShrink: 0 }}>{label}</span>
      <span
        style={{
          color: 'var(--text-primary)',
          flex: 1,
          wordBreak: 'break-all',
          fontFamily: mono ? 'monospace' : 'inherit',
          fontSize: mono ? '11px' : '12px',
        }}
      >
        {value}
      </span>
    </div>
  );
}
