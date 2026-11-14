'use client';
import React from 'react';
import { formatRelativeTime } from '@/lib/utils/time';

export interface EventLogEntry {
  id: string;
  type: string;
  message: string;
  status: 'sent' | 'failed';
  timestamp: string;
}

const TYPE_LABEL: Record<string, string> = {
  SYSTEM_ALERT: 'System Alert',
  FEATURE_ANNOUNCEMENT: 'Announcement',
  MAINTENANCE_NOTICE: 'Maintenance',
  SERVICE_OUTAGE: 'Outage',
};

interface EventLogProps {
  entries: EventLogEntry[];
}

export function EventLog({ entries }: EventLogProps) {
  return (
    <div style={{ border: '1px solid var(--border-default)', borderRadius: '6px', overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-default)', flexShrink: 0 }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          RECENT BROADCASTS — THIS SESSION
        </span>
      </div>

      {/* Table */}
      <div style={{ overflow: 'auto', flex: 1 }}>
        {entries.length === 0 ? (
          <div style={{ padding: '24px 16px', fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center' }}>
            No broadcasts sent this session.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
                {['Time', 'Type', 'Message', 'Status'].map(h => (
                  <th
                    key={h}
                    style={{
                      padding: '6px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600,
                      color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em',
                      borderBottom: '1px solid var(--border-muted)', whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-muted)' }}>
                  <td style={{ padding: '7px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {formatRelativeTime(e.timestamp)}
                  </td>
                  <td style={{ padding: '7px 12px', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '11px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', padding: '1px 6px', borderRadius: '4px' }}>
                      {TYPE_LABEL[e.type] ?? e.type}
                    </span>
                  </td>
                  <td style={{ padding: '7px 12px', color: 'var(--text-primary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {e.message}
                  </td>
                  <td style={{ padding: '7px 12px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: e.status === 'sent' ? 'var(--success)' : 'var(--danger)' }}>
                      {e.status === 'sent' ? 'Sent' : 'Failed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
