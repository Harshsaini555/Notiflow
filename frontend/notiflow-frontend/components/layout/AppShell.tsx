'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface AppShellProps {
  children: React.ReactNode;
  unreadCount?: number;
  userEmail?: string;
  userRole?: 'USER' | 'ADMIN';
  onLogout?: () => void;
}

export function AppShell({ children, unreadCount = 0, userEmail, userRole, onLogout }: AppShellProps) {
  const { theme, toggle } = useTheme();
  const pathname = usePathname();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Top navigation bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          height: '48px',
          backgroundColor: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: '16px',
        }}
      >
        {/* Left: Logo + nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
          <Link
            href={userRole === 'ADMIN' ? '/admin' : '/inbox'}
            style={{
              fontWeight: 700,
              fontSize: '15px',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              textDecoration: 'none',
            }}
          >
            NotiFlow
          </Link>

          {userRole === 'USER' && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <NavLink href="/inbox" active={pathname === '/inbox'}>
                Inbox
              </NavLink>
            </nav>
          )}

          {userRole === 'ADMIN' && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <NavLink href="/admin" active={pathname === '/admin'}>
                Admin
              </NavLink>
            </nav>
          )}
        </div>

        {/* Right: unread badge, theme toggle, user, logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {userRole === 'USER' && unreadCount > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '0 8px',
                height: '24px',
                backgroundColor: 'var(--accent)',
                color: '#fff',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <Bell size={12} />
              {unreadCount > 99 ? '99+' : unreadCount}
            </div>
          )}

          <button
            onClick={toggle}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border-default)',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          {userEmail && (
            <span
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                padding: '0 8px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: '4px',
                border: '1px solid var(--border-muted)',
                maxWidth: '180px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {userEmail}
              {userRole === 'ADMIN' && (
                <span style={{ marginLeft: '4px', color: 'var(--accent)', fontWeight: 600 }}>· Admin</span>
              )}
            </span>
          )}

          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign out"
              style={{
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-default)',
                borderRadius: '6px',
                backgroundColor: 'transparent',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Page content */}
      <main>{children}</main>
    </div>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        fontSize: '13px',
        fontWeight: active ? 600 : 400,
        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        padding: '4px 8px',
        borderRadius: '4px',
        textDecoration: 'none',
        backgroundColor: active ? 'var(--bg-secondary)' : 'transparent',
      }}
    >
      {children}
    </Link>
  );
}
