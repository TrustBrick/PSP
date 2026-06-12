import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext.js';

const SUMMARY = [
  { label: 'Total Admins',     value: '24',     delta: '+2 this month',     tone: 'success' },
  { label: 'Total Merchants',  value: '1,284',  delta: '92% active',        tone: 'success' },
  { label: 'Platform Volume',  value: '$ 12.4M', delta: '+5.6% MoM',        tone: 'success' },
  { label: 'High-Risk Alerts', value: '11',     delta: '3 escalated',       tone: 'danger'  },
];

const PLATFORM_VOLUME = [
  { day: 'Mon', volume: 184200 },
  { day: 'Tue', volume: 217800 },
  { day: 'Wed', volume: 243900 },
  { day: 'Thu', volume: 199800 },
  { day: 'Fri', volume: 287100 },
  { day: 'Sat', volume: 231000 },
  { day: 'Sun', volume: 264200 },
];

const TENANT_HEALTH = [
  { tier: 'Tier-1', healthy: 18,  warning: 2, critical: 0 },
  { tier: 'Tier-2', healthy: 54,  warning: 6, critical: 1 },
  { tier: 'Tier-3', healthy: 312, warning: 41, critical: 4 },
  { tier: 'Trial', healthy: 121, warning: 8, critical: 2 },
];

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  return (
    <div className="dashboard">
      <section className="welcome-card welcome-card--super">
        <div>
          <h2 className="welcome-card__title">Ecosystem Command Center</h2>
          <p className="welcome-card__subtitle">
            Welcome, {user?.full_name || 'Super Admin'}. Multi-tenant performance and governance at a glance.
          </p>
        </div>
        <div className="welcome-card__cta">
          <button className="btn btn--primary">+ Provision Admin</button>
          <button className="btn btn--ghost">System Config</button>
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

      <section className="charts-row">
        <div className="panel">
          <div className="panel__head">
            <h3>Platform Volume — last 7 days</h3>
            <span className="text-muted">USD</span>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={PLATFORM_VOLUME} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#eef1f6" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="volume"
                  stroke="#4f8ef7"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4f8ef7' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel__head">
            <h3>Tenant Health by Tier</h3>
            <span className="text-muted"># merchants</span>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={TENANT_HEALTH} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#eef1f6" strokeDasharray="3 3" />
                <XAxis dataKey="tier" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="healthy" name="Healthy" stackId="a" fill="#2ecc71" radius={[0, 0, 0, 0]} />
                <Bar dataKey="warning" name="Warning" stackId="a" fill="#f39c12" />
                <Bar dataKey="critical" name="Critical" stackId="a" fill="#e74c3c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Governance Snapshot</h3>
          <span className="text-muted">Last 24 hours</span>
        </div>
        <div className="governance-grid">
          <div className="governance-tile">
            <span className="governance-tile__label">New Onboardings</span>
            <strong className="governance-tile__value">37</strong>
            <span className="text-muted">23 merchants · 14 sub-accounts</span>
          </div>
          <div className="governance-tile">
            <span className="governance-tile__label">Policy Violations</span>
            <strong className="governance-tile__value text-danger">5</strong>
            <span className="text-muted">2 require manual review</span>
          </div>
          <div className="governance-tile">
            <span className="governance-tile__label">Avg. Settlement Time</span>
            <strong className="governance-tile__value">11m 42s</strong>
            <span className="text-success">↓ 8% vs last week</span>
          </div>
          <div className="governance-tile">
            <span className="governance-tile__label">API Uptime</span>
            <strong className="governance-tile__value text-success">99.98%</strong>
            <span className="text-muted">Rolling 30-day SLA</span>
          </div>
        </div>
      </section>
    </div>
  );
}
