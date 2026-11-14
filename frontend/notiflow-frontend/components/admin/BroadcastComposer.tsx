'use client';
import React, { useState } from 'react';
import { AlertCircle, Sparkles, Wrench, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { adminApi } from '@/lib/api/admin';
import { Button } from '@/components/ui/Button';

const EVENT_TYPES = [
  { value: 'SYSTEM_ALERT', label: 'System Alert', icon: AlertCircle },
  { value: 'FEATURE_ANNOUNCEMENT', label: 'Feature Announcement', icon: Sparkles },
  { value: 'MAINTENANCE_NOTICE', label: 'Maintenance Notice', icon: Wrench },
  { value: 'SERVICE_OUTAGE', label: 'Service Outage', icon: AlertTriangle },
] as const;

type EventType = typeof EVENT_TYPES[number]['value'];

interface BroadcastComposerProps {
  onSent?: (entry: { type: string; message: string; status: 'sent' | 'failed'; timestamp: string }) => void;
}

export function BroadcastComposer({ onSent }: BroadcastComposerProps) {
  const [type, setType] = useState<EventType>('SYSTEM_ALERT');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [preview, setPreview] = useState(false);
  const [cooldown, setCooldown] = useState(false);

  const selectedType = EVENT_TYPES.find(t => t.value === type)!;
  const Icon = selectedType.icon;
  const charCount = message.trim().length;
  const valid = type && charCount >= 1 && charCount <= 1000;

  const handleSubmit = () => {
    if (!valid) return;
    setConfirming(true);
  };

  const handleConfirm = async () => {
    setConfirming(false);
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await adminApi.createEvent(type, message.trim());
      setSuccess('Broadcast sent successfully.');
      onSent?.({ type, message: message.trim(), status: 'sent', timestamp: new Date().toISOString() });
      setMessage('');
      setCooldown(true);
      setTimeout(() => setCooldown(false), 5000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Send failed';
      setError(msg);
      onSent?.({ type, message: message.trim(), status: 'failed', timestamp: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '6px 10px',
    fontSize: '13px',
    border: '1px solid var(--border-default)',
    borderRadius: '6px',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    outline: 'none',
  };

  return (
    <div style={{ border: '1px solid var(--border-default)', borderRadius: '6px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-default)' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>BROADCAST COMPOSER</span>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Type */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px' }}>
            Notification Type
          </label>
          <select
            value={type}
            onChange={e => setType(e.target.value as EventType)}
            style={{ ...inputStyle, height: '32px' }}
          >
            {EVENT_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Message */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Message
            </label>
            <span style={{ fontSize: '11px', color: charCount > 900 ? 'var(--warning)' : 'var(--text-muted)' }}>
              {charCount}/1000
            </span>
          </div>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            maxLength={1000}
            rows={4}
            placeholder="Write your message…"
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
          />
        </div>

        {/* Preview toggle */}
        {message.trim() && (
          <button
            onClick={() => setPreview(p => !p)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px',
              color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            {preview ? <EyeOff size={12} /> : <Eye size={12} />}
            {preview ? 'Hide preview' : 'Preview notification'}
          </button>
        )}

        {/* Preview card */}
        {preview && message.trim() && (
          <div
            style={{
              padding: '10px 12px',
              border: '1px solid var(--border-default)',
              borderLeft: '3px solid var(--accent)',
              borderRadius: '6px',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex', gap: '10px', alignItems: 'flex-start',
            }}
          >
            <Icon size={14} style={{ color: 'var(--accent)', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>{selectedType.label}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{message.trim()}</div>
            </div>
          </div>
        )}

        {/* Feedback */}
        {error && (
          <div style={{ fontSize: '12px', color: 'var(--danger)', backgroundColor: 'var(--danger-subtle)', padding: '8px 10px', borderRadius: '4px' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ fontSize: '12px', color: 'var(--success)', backgroundColor: 'var(--success-subtle)', padding: '8px 10px', borderRadius: '4px' }}>
            {success}
          </div>
        )}

        {/* Confirm step */}
        {confirming ? (
          <div style={{ border: '1px solid var(--warning)', borderRadius: '6px', padding: '12px', backgroundColor: 'var(--warning-subtle)' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: '0 0 10px 0' }}>
              ⚠ This will send to <strong>all registered users</strong>. Are you sure?
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="danger" size="sm" onClick={handleConfirm}>Confirm & Send</Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <Button
            variant="primary"
            size="md"
            loading={loading}
            disabled={!valid || cooldown}
            onClick={handleSubmit}
            style={{ alignSelf: 'flex-start' }}
          >
            {cooldown ? 'Sent (wait 5s)' : 'Send Broadcast'}
          </Button>
        )}
      </div>
    </div>
  );
}
