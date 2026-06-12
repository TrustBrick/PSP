import React from 'react';
import { useAuth } from '../../context/AuthContext.js';

const SUMMARY = [
  { label: 'Available Balance', value: '$ 42,860.50', delta: '+ $1,240 this week', tone: 'success' },
  { label: 'Pending Settlements', value: '$ 5,210.00', delta: '3 batches in queue', tone: 'warning' },
  { label: 'Transactions (24h)', value: '128', delta: 'Up 12%', tone: 'success' },
  { label: 'Failed Charges', value: '4', delta: '0.3% of volume', tone: 'danger' },
];

const ACTIVITY = [
  { id: 'TXN-99812', kind: 'Deposit', amount: '$ 1,200.00', status: 'Success', at: '2 min ago' },
  { id: 'TXN-99811', kind: 'Withdrawal', amount: '$ 450.00', status: 'Pending', at: '14 min ago' },
  { id: 'TXN-99810', kind: 'Settlement', amount: '$ 3,800.00', status: 'Success', at: '1 hr ago' },
  { id: 'TXN-99807', kind: 'Deposit', amount: '$ 75.00', status: 'Failed', at: '3 hr ago' },
];

export default function MerchantDashboard() {
  const { user } = useAuth();
  return (
    <div className="dashboard">
      <section className="welcome-card">
        <div>
          <h2 className="welcome-card__title">Welcome back, {user?.full_name || 'Merchant'} 👋</h2>
          <p className="welcome-card__subtitle">
            Here is a snapshot of your account performance and recent activity.
          </p>
        </div>
        <div className="welcome-card__cta">
          <button className="btn btn--primary">+ New Deposit Request</button>
          <button className="btn btn--ghost">Withdraw Funds</button>
        </div>
      </section>

      <section className="summary-grid">
        {SUMMARY.map((card) => (
          <div className="summary-card" key={card.label}>
            <span className="summary-card__label">{card.label}</span>
            <strong className="summary-card__value">{card.value}</strong>
            <span className={`summary-card__delta summary-card__delta--${card.tone}`}>
              {card.delta}
            </span>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Recent Activity</h3>
          <a href="#" onClick={(e) => e.preventDefault()}>View all</a>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {ACTIVITY.map((row) => (
                <tr key={row.id}>
                  <td><code>{row.id}</code></td>
                  <td>{row.kind}</td>
                  <td className="numeric">{row.amount}</td>
                  <td>
                    <span className={`status-pill status-pill--${row.status.toLowerCase()}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="text-muted">{row.at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
