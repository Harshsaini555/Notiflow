'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminApi, AdminStats } from '@/lib/api/admin';
import { Button } from '@/components/ui/Button';
import { formatFullDate } from '@/lib/utils/time';

export function MetricsPanel() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stats unavailable');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [fetch]);

  const metrics = [
    { label: 'Total Notifications', value: stats?.totalNotifications ?? null },
    { label: 'Unread', value: stats?.unreadNotifications ?? null },
    { label: 'Registered Users', value: stats?.userCount ?? null },
    { label: 'Last Updated', value: stats ? formatFullDate(stats.timestamp) : null, wide: true },
  ];

  return (
    <div
      style={{
        border: '1px solid var(--border-default)',
        borderRadius: '6px',
        overflow: 'hidden',
        marginBottom: '20px',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 16px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          SYSTEM METRICS
        </span>
        <Button
          variant="ghost"
          size="sm"
          icon={<RefreshCw size={11} className={loading ? 'animate-spin' : ''} />}
          onClick={fetch}
          disabled={loading}
        >
          Refresh
        </Button>
      </div>

      {/* Stats row */}
      {error ? (
        <div style={{ padding: '16px', fontSize: '13px', color: 'var(--danger)' }}>
          {error} — <button onClick={fetch} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px' }}>retry</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {metrics.map((m, i) => (
            <div
              key={m.label}
              style={{
                padding: '14px 20px',
                borderRight: i < metrics.length - 1 ? '1px solid var(--border-muted)' : 'none',
                minWidth: m.wide ? '200px' : '120px',
              }}
            >
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {m.label}
              </div>
              <div style={{ fontSize: m.wide ? '13px' : '20px', fontWeight: m.wide ? 400 : 700, color: 'var(--text-primary)' }}>
                {loading ? '—' : m.value !== null ? String(m.value) : '—'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
