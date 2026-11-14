'use client';
import React from 'react';
import { Check, EyeOff, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';

interface BulkActionsBarProps {
  selectedCount: number;
  totalCount: number;
  onMarkRead: () => void;
  onMarkUnread: () => void;
  onDelete: () => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export function BulkActionsBar({
  selectedCount,
  totalCount,
  onMarkRead,
  onMarkUnread,
  onDelete,
  onSelectAll,
  onClear,
}: BulkActionsBarProps) {
  const allSelected = selectedCount === totalCount && totalCount > 0;
  const someSelected = selectedCount > 0 && selectedCount < totalCount;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 16px',
        backgroundColor: 'var(--accent-subtle)',
        borderBottom: '1px solid var(--border-default)',
      }}
    >
      <Checkbox
        checked={allSelected}
        indeterminate={someSelected}
        onChange={checked => (checked ? onSelectAll() : onClear())}
      />

      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
        {selectedCount} selected
      </span>

      <div style={{ width: '1px', height: '16px', backgroundColor: 'var(--border-default)', margin: '0 4px' }} />

      <Button variant="ghost" size="sm" icon={<Check size={12} />} onClick={onMarkRead}>
        Mark read
      </Button>
      <Button variant="ghost" size="sm" icon={<EyeOff size={12} />} onClick={onMarkUnread}>
        Mark unread
      </Button>
      <Button variant="danger" size="sm" icon={<Trash2 size={12} />} onClick={onDelete}>
        Delete
      </Button>

      <div style={{ flex: 1 }} />

      <button
        onClick={onClear}
        style={{
          display: 'flex', alignItems: 'center', gap: '4px', padding: '2px 8px',
          fontSize: '12px', color: 'var(--text-secondary)', border: 'none',
          background: 'none', cursor: 'pointer', borderRadius: '4px',
        }}
      >
        <X size={12} /> Clear
      </button>
    </div>
  );
}
