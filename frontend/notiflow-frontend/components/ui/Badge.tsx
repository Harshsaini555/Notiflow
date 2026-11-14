'use client';
import React from 'react';

type BadgeVariant = 'default' | 'unread' | 'success' | 'danger' | 'warning' | 'muted';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const variantColors: Record<BadgeVariant, React.CSSProperties> = {
  default: { backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' },
  unread: { backgroundColor: 'var(--accent)', color: '#fff' },
  success: { backgroundColor: 'var(--success-subtle)', color: 'var(--success)' },
  danger: { backgroundColor: 'var(--danger-subtle)', color: 'var(--danger)' },
  warning: { backgroundColor: 'var(--warning-subtle)', color: 'var(--warning)' },
  muted: { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' },
};

export function Badge({ variant = 'default', children, style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0 6px',
        height: '20px',
        fontSize: '11px',
        fontWeight: 500,
        letterSpacing: '0.03em',
        borderRadius: '4px',
        whiteSpace: 'nowrap',
        ...variantColors[variant],
        ...style,
      }}
    >
      {children}
    </span>
  );
}
