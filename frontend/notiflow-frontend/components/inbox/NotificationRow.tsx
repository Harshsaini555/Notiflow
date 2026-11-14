'use client';
import React, { useState } from 'react';
import { AlertCircle, Sparkles, Wrench, AlertTriangle, Check, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Notification, NotificationType, NotificationPriority } from '@/types/notification';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatRelativeTime } from '@/lib/utils/time';

const typeIcon: Record<NotificationType, React.ReactNode> = {
  SYSTEM_ALERT: <AlertCircle size={14} />,
  FEATURE_ANNOUNCEMENT: <Sparkles size={14} />,
  MAINTENANCE_NOTICE: <Wrench size={14} />,
  SERVICE_OUTAGE: <AlertTriangle size={14} />,
};

const typeLabel: Record<NotificationType, string> = {
  SYSTEM_ALERT: 'System Alert',
  FEATURE_ANNOUNCEMENT: 'Announcement',
  MAINTENANCE_NOTICE: 'Maintenance',
  SERVICE_OUTAGE: 'Outage',
};

const priorityColor: Record<NotificationPriority, string> = {
  CRITICAL: 'var(--danger)',
  HIGH: 'var(--warning)',
  MEDIUM: 'var(--accent)',
  LOW: 'var(--text-muted)',
};

interface NotificationRowProps {
  notification: Notification;
  isSelected: boolean;
  isFocused: boolean;
  onToggleSelect: (id: string) => void;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}

export function NotificationRow({
  notification,
  isSelected,
  isFocused,
  onToggleSelect,
  onMarkRead,
  onMarkUnread,
  onDelete,
  onSelect,
}: NotificationRowProps) {
  const [hovered, setHovered] = useState(false);
  const isUnread = notification.status === 'UNREAD';
  const priority = notification.payload.priority;
  const prioColor = priority ? priorityColor[priority] : undefined;

  return (
    <div
      role="row"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(notification.id)}
      onKeyDown={e => { if (e.key === 'Enter') onSelect(notification.id); }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '0 16px',
        height: '44px',
        cursor: 'pointer',
        backgroundColor: isSelected
          ? 'var(--accent-subtle)'
          : hovered || isFocused
          ? 'var(--bg-secondary)'
          : 'var(--bg-primary)',
        borderLeft: isUnread ? '3px solid var(--unread-dot)' : '3px solid transparent',
        borderBottom: '1px solid var(--border-muted)',
        transition: 'background-color 0.08s',
        position: 'relative',
        outline: isFocused ? '2px solid var(--accent)' : 'none',
        outlineOffset: '-2px',
      }}
    >
      {/* Checkbox — visible on hover/selected */}
      <div
        style={{ width: '16px', opacity: hovered || isSelected || isFocused ? 1 : 0, flexShrink: 0 }}
        onClick={e => { e.stopPropagation(); onToggleSelect(notification.id); }}
      >
        <Checkbox
          checked={isSelected}
          onChange={() => onToggleSelect(notification.id)}
        />
      </div>

      {/* Type icon */}
      <div
        style={{
          flexShrink: 0,
          color: prioColor ?? (isUnread ? 'var(--accent)' : 'var(--text-muted)'),
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {typeIcon[notification.type]}
      </div>

      {/* Message */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            fontSize: '13px',
            fontWeight: isUnread ? 600 : 400,
            color: isUnread ? 'var(--text-primary)' : 'var(--text-secondary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {notification.payload.message}
        </span>

        {/* Type badge */}
        <span
          style={{
            flexShrink: 0,
            fontSize: '11px',
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-tertiary)',
            padding: '1px 6px',
            borderRadius: '4px',
            whiteSpace: 'nowrap',
          }}
        >
          {typeLabel[notification.type]}
        </span>
      </div>

      {/* Timestamp */}
      <span
        style={{
          flexShrink: 0,
          fontSize: '12px',
          color: 'var(--text-muted)',
          whiteSpace: 'nowrap',
          minWidth: '56px',
          textAlign: 'right',
        }}
      >
        {formatRelativeTime(notification.createdAt)}
      </span>

      {/* Hover actions */}
      {hovered && (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: '4px' }}
          onClick={e => e.stopPropagation()}
        >
          <IconBtn
            title={isUnread ? 'Mark as read' : 'Mark as unread'}
            onClick={() => isUnread ? onMarkRead(notification.id) : onMarkUnread(notification.id)}
          >
            {isUnread ? <Check size={12} /> : <EyeOff size={12} />}
          </IconBtn>
          <IconBtn title="Delete" onClick={() => onDelete(notification.id)} danger>
            <Trash2 size={12} />
          </IconBtn>
        </div>
      )}
    </div>
  );
}

function IconBtn({ children, onClick, title, danger }: {
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        width: '24px',
        height: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid var(--border-default)',
        borderRadius: '4px',
        backgroundColor: 'var(--bg-primary)',
        color: danger ? 'var(--danger)' : 'var(--text-secondary)',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
