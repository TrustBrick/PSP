import React, { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import { useAuth } from '../context/AuthContext.js';

const PORTAL_TITLES = {
  merchant: 'Merchant Portal',
  admin: 'Admin Portal',
  superadmin: 'Super Admin Portal',
};

export default function Layout({ portal = 'merchant', children }) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeKey, setActiveKey] = useState('dashboard');

  const initial = (user?.full_name || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <div className="app-shell">
      <Sidebar
        portal={portal}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeKey={activeKey}
        onNavigate={setActiveKey}
      />

      <div className="app-main">
        <header className="app-header">
          <button
            type="button"
            className="app-header__hamburger"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <div className="app-header__title">
            <span className="app-header__crumb">{PORTAL_TITLES[portal]}</span>
            <span className="app-header__sep" aria-hidden="true">›</span>
            <span className="app-header__page">Dashboard</span>
          </div>

          <div className="app-header__user">
            <div className="app-header__user-info">
              <span className="app-header__user-name">{user?.full_name || 'Guest'}</span>
              <span className="app-header__user-role">{user?.role || ''}</span>
            </div>
            <div className="app-header__avatar" aria-hidden="true">{initial}</div>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
