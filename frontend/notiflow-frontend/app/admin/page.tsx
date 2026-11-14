'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AppShell } from '@/components/layout/AppShell';
import { MetricsPanel } from '@/components/admin/MetricsPanel';
import { BroadcastComposer } from '@/components/admin/BroadcastComposer';
import { EventLog, EventLogEntry } from '@/components/admin/EventLog';
import { ToastProvider, useToast } from '@/components/ui/Toast';

function AdminContent() {
  const router = useRouter();
  const { user, logout, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [logEntries, setLogEntries] = useState<EventLogEntry[]>([]);

  // Auth guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/login'); return; }
    if (user.role !== 'ADMIN') { router.replace('/inbox'); }
  }, [user, authLoading, router]);

  const handleSent = (entry: Omit<EventLogEntry, 'id'>) => {
    const newEntry: EventLogEntry = { ...entry, id: Math.random().toString(36).slice(2) };
    setLogEntries(prev => [newEntry, ...prev].slice(0, 20));
    if (entry.status === 'sent') toast('Broadcast sent to all users', 'success');
    else toast('Broadcast failed to send', 'error');
  };

  if (authLoading || !user || user.role !== 'ADMIN') return null;

  return (
    <AppShell userEmail={user.email} userRole={user.role} onLogout={logout}>
      <div
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Page header */}
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
            Admin Operations
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
            System health, broadcast manager, and session event log.
          </p>
        </div>

        {/* Metrics */}
        <MetricsPanel />

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-muted)', margin: 0 }} />

        {/* Two-column layout */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '20px',
          }}
          className="lg:grid-cols-[3fr_2fr]"
        >
          <BroadcastComposer onSent={handleSent} />
          <div style={{ minHeight: '300px' }}>
            <EventLog entries={logEntries} />
          </div>
        </div>

        {/* Footer note */}
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
          All admin actions are scoped to this session. Broadcast events are delivered asynchronously via Kafka.
        </p>
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <ToastProvider>
      <AdminContent />
    </ToastProvider>
  );
}
