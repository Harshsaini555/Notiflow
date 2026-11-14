'use client';
import React from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { NotificationFilters, NotificationType, FilterStatus, SortOrder } from '@/types/notification';
import { Button } from '@/components/ui/Button';
import { useDebounce } from '@/hooks/useDebounce';
import { useEffect, useState } from 'react';

const TYPES: { value: NotificationType | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'SYSTEM_ALERT', label: 'System Alert' },
  { value: 'FEATURE_ANNOUNCEMENT', label: 'Announcement' },
  { value: 'MAINTENANCE_NOTICE', label: 'Maintenance' },
  { value: 'SERVICE_OUTAGE', label: 'Service Outage' },
];

interface FilterBarProps {
  filters: NotificationFilters;
  unreadCount: number;
  onChange: (filters: NotificationFilters) => void;
  onMarkAllRead: () => void;
}

export function FilterBar({ filters, unreadCount, onChange, onMarkAllRead }: FilterBarProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(localSearch, 300);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ ...filters, search: debouncedSearch });
    }
  }, [debouncedSearch]); // eslint-disable-line

  const setStatus = (status: FilterStatus) => onChange({ ...filters, status });
  const setType = (type: NotificationType | 'all') => onChange({ ...filters, type });
  const setSort = (sort: SortOrder) => onChange({ ...filters, sort });

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: active ? 600 : 400,
    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: 'none',
    border: 'none',
    borderBottom: active ? '2px solid var(--text-primary)' : '2px solid transparent',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        borderBottom: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-primary)',
        padding: '0 16px',
        flexWrap: 'wrap',
      }}
    >
      {/* Status tabs */}
      <div style={{ display: 'flex', alignItems: 'center', marginRight: '8px' }}>
        <button style={tabStyle(filters.status === 'all')} onClick={() => setStatus('all')}>
          All
        </button>
        <button style={tabStyle(filters.status === 'unread')} onClick={() => setStatus('unread')}>
          Unread {unreadCount > 0 && (
            <span style={{
              marginLeft: '4px', backgroundColor: 'var(--accent)', color: '#fff',
              borderRadius: '10px', padding: '0 5px', fontSize: '10px', fontWeight: 700,
            }}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
        <button style={tabStyle(filters.status === 'read')} onClick={() => setStatus('read')}>
          Read
        </button>
      </div>

      {/* Separator */}
      <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-default)', margin: '0 8px' }} />

      {/* Type dropdown */}
      <NativeSelect
        value={filters.type}
        onChange={v => setType(v as NotificationType | 'all')}
        options={TYPES}
      />

      {/* Sort dropdown */}
      <NativeSelect
        value={filters.sort}
        onChange={v => setSort(v as SortOrder)}
        options={[
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' },
        ]}
        style={{ marginLeft: '6px' }}
      />

      {/* Separator */}
      <div style={{ flex: 1 }} />

      {/* Search */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginRight: '8px' }}>
        <Search size={12} style={{ position: 'absolute', left: '8px', color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search notifications…"
          value={localSearch}
          onChange={e => setLocalSearch(e.target.value)}
          style={{
            paddingLeft: '26px',
            paddingRight: '8px',
            height: '28px',
            fontSize: '12px',
            border: '1px solid var(--border-default)',
            borderRadius: '6px',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            outline: 'none',
            width: '180px',
          }}
        />
      </div>

      {/* Mark all read */}
      {unreadCount > 0 && (
        <Button variant="ghost" size="sm" onClick={onMarkAllRead} style={{ fontSize: '12px', marginLeft: '4px' }}>
          Mark all read
        </Button>
      )}
    </div>
  );
}

function NativeSelect({
  value,
  onChange,
  options,
  style,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  style?: React.CSSProperties;
}) {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', ...style }}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          appearance: 'none',
          padding: '3px 24px 3px 8px',
          fontSize: '12px',
          border: '1px solid var(--border-default)',
          borderRadius: '6px',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          height: '28px',
          outline: 'none',
        }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={10} style={{ position: 'absolute', right: '7px', color: 'var(--text-muted)', pointerEvents: 'none' }} />
    </div>
  );
}
