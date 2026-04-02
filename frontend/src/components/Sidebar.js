import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⬡' },
  { to: '/coldcalls', label: 'Cold Calls', icon: '📞' },
  { to: '/clients', label: 'Clients', icon: '◈' },
  { to: '/calls', label: 'Call Log', icon: '◎' },
  { to: '/products', label: 'Products', icon: '📦' },
  { to: '/projects', label: 'Projects', icon: '◧' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: 'var(--surface)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', position: 'fixed', top: 0, left: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.03em' }}>
          <span style={{ color: 'var(--accent)' }}>Freelance</span>
          <span style={{ color: 'var(--text)' }}>CRM</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
          B2B Sales Tracker
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
              borderRadius: 10, marginBottom: 4, textDecoration: 'none',
              fontSize: 14, fontWeight: 600, transition: 'all 0.15s',
              background: isActive ? 'rgba(124,92,252,0.12)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--muted)',
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
            })}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{
          background: 'var(--surface2)', borderRadius: 10, padding: '12px 14px',
          marginBottom: 8,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
            {user?.username}
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            {user?.email || 'Freelancer'}
          </div>
        </div>
        <button onClick={handleLogout} className="btn-ghost" style={{ width: '100%', fontSize: 13 }}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}