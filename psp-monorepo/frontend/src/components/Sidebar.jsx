import React from 'react';
import { useAuth } from '../context/AuthContext.js';

const NAV_SCHEMAS = {
  merchant: [
    { key: 'dashboard', label: 'Dashboard', icon: '▣' },
    { key: 'deposit', label: 'Deposit Request', icon: '⤵' },
    { key: 'withdrawal', label: 'Withdrawal Request', icon: '⤴' },
    { key: 'transactions', label: 'Transaction History', icon: '⧈' },
    { key: 'settlement', label: 'Settlement Request', icon: '⚖' },
    { key: 'balance', label: 'Balance Enquiry', icon: '₿' },
    { key: 'txEnquiry', label: 'Transaction Enquiry', icon: '⍰' },
    { key: 'notifications', label: 'Notifications', icon: '◎' },
    { key: 'integrations', label: 'Integrations', icon: '⧉' },
    { key: 'profile', label: 'Profile', icon: '☺' },
  ],
  admin: [
    { key: 'dashboard', label: 'Dashboard', icon: '▣' },
    { key: 'merchants', label: 'Merchants', icon: '⌂' },
    { key: 'transactions', label: 'Transactions', icon: '⧈' },
    { key: 'deposits', label: 'Deposits', icon: '⤵' },
    { key: 'withdrawals', label: 'Withdrawals', icon: '⤴' },
    { key: 'settlements', label: 'Settlements', icon: '⚖' },
    { key: 'risk', label: 'Risk Analysis', icon: '⚠' },
    { key: 'notifications', label: 'Notifications', icon: '◎' },
    { key: 'profile', label: 'Profile', icon: '☺' },
  ],
  superadmin: [
    { key: 'dashboard', label: 'Dashboard', icon: '▣' },
    { key: 'admins', label: 'Manage Admins', icon: '♔' },
    { key: 'merchants', label: 'Manage Merchants', icon: '⌂' },
    { key: 'transactions', label: 'Transactions', icon: '⧈' },
    { key: 'risk', label: 'Risk Analysis', icon: '⚠' },
    { key: 'config', label: 'System Config', icon: '⚙' },
    { key: 'notifications', label: 'Notifications', icon: '◎' },
    { key: 'profile', label: 'Profile', icon: '☺' },
  ],
};

const PORTAL_LABELS = {
  merchant: 'Merchant Portal',
  admin: 'Admin Portal',
  superadmin: 'Super Admin',
};

export default function Sidebar({ portal = 'merchant', isOpen = true, onClose, activeKey = 'dashboard', onNavigate }) {
  const { logout } = useAuth();
  const items = NAV_SCHEMAS[portal] || NAV_SCHEMAS.merchant;

  const handleClick = (key) => {
    if (onNavigate) onNavigate(key);
    if (onClose) onClose();
  };

  const handleSignOut = () => {
    logout();
    const path =
      portal === 'admin'
        ? '/admin/login'
        : portal === 'superadmin'
        ? '/superadmin/login'
        : '/merchant/login';
    window.location.assign(path);
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar__brand">
          <div className="sidebar__logo" aria-hidden="true">P</div>
          <div className="sidebar__brand-text">
            <span className="sidebar__brand-name">PSP Platform</span>
            <span className="sidebar__brand-portal">{PORTAL_LABELS[portal]}</span>
          </div>
        </div>

        <nav className="sidebar__nav">
          <ul>
            {items.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  className={`sidebar__nav-item ${activeKey === item.key ? 'sidebar__nav-item--active' : ''}`}
                  onClick={() => handleClick(item.key)}
                >
                  <span className="sidebar__nav-icon" aria-hidden="true">{item.icon}</span>
                  <span className="sidebar__nav-label">{item.label}</span>
                </button>
              </li>
            ))}
            <li className="sidebar__divider" aria-hidden="true" />
            <li>
              <button
                type="button"
                className="sidebar__nav-item sidebar__nav-item--danger"
                onClick={handleSignOut}
              >
                <span className="sidebar__nav-icon" aria-hidden="true">{'⏻'}</span>
                <span className="sidebar__nav-label">Sign Out</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}
