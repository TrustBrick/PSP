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
  { label: 'Total Merchants', value: '1,284', delta: '+42 this month', tone: 'success' },
  { label: 'Total Transactions', value: '92,431', delta: '+8.4% WoW', tone: 'success' },
  { label: 'Pending Settlements', value: '$ 184,520', delta: '17 awaiting approval', tone: 'warning' },
  { label: 'Active Alerts', value: '6', delta: '2 high-risk', tone: 'danger' },
];

const VOLUME_SERIES = [
  { day: 'Mon', volume: 18420 },
  { day: 'Tue', volume: 21780 },
  { day: 'Wed', volume: 24390 },
  { day: 'Thu', volume: 19980 },
  { day: 'Fri', volume: 28710 },
  { day: 'Sat', volume: 23100 },
  { day: 'Sun', volume: 26420 },
];

const FLOW_SERIES = [
  { day: 'Mon', deposit: 12200, withdrawal: 7400 },
  { day: 'Tue', deposit: 14820, withdrawal: 8210 },
  { day: 'Wed', deposit: 17120, withdrawal: 9460 },
  { day: 'Thu', deposit: 13880, withdrawal: 8830 },
  { day: 'Fri', deposit: 19420, withdrawal: 10720 },
  { day: 'Sat', deposit: 16100, withdrawal: 9100 },
  { day: 'Sun', deposit: 17840, withdrawal: 9620 },
];

const TRANSACTIONS = [
  { id: 'TXN-1029', merchant: 'Acme Co.',         amount: '$ 1,820.00', type: 'Deposit',     status: 'Success', date: '2026-06-12 10:42' },
  { id: 'TXN-1028', merchant: 'Bluebird Ltd.',    amount: '$ 540.00',   type: 'Withdrawal',  status: 'Pending', date: '2026-06-12 10:31' },
  { id: 'TXN-1027', merchant: 'Quill Studios',    amount: '$ 3,400.00', type: 'Settlement',  status: 'Success', date: '2026-06-12 10:11' },
  { id: 'TXN-1026', merchant: 'Northwind Bank',   amount: '$ 980.00',   type: 'Deposit',     status: 'Failed',  date: '2026-06-12 09:58' },
  { id: 'TXN-1025', merchant: 'Lumen LLC',        amount: '$ 220.00',   type: 'Deposit',     status: 'Success', date: '2026-06-12 09:42' },
  { id: 'TXN-1024', merchant: 'Sigma Retail',     amount: '$ 1,150.00', type: 'Withdrawal',  status: 'Pending', date: '2026-06-12 09:20' },
  { id: 'TXN-1023', merchant: 'Pearl Markets',    amount: '$ 760.00',   type: 'Deposit',     status: 'Success', date: '2026-06-12 09:05' },
  { id: 'TXN-1022', merchant: 'Trident Imports',  amount: '$ 4,250.00', type: 'Settlement',  status: 'Success', date: '2026-06-12 08:48' },
  { id: 'TXN-1021', merchant: 'Helios Energy',    amount: '$ 90.00',    type: 'Deposit',     status: 'Failed',  date: '2026-06-12 08:30' },
  { id: 'TXN-1020', merchant: 'Vertex Capital',   amount: '$ 2,500.00', type: 'Withdrawal',  status: 'Success', date: '2026-06-12 08:11' },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <div className="dashboard">
      <section className="welcome-card">
        <div>
          <h2 className="welcome-card__title">Operations Overview</h2>
          <p className="welcome-card__subtitle">
            Welcome, {user?.full_name || 'Admin'}. Real-time view of merchant activity and settlements.
          </p>
        </div>
        <div className="welcome-card__cta">
          <button className="btn btn--primary">Approve Settlements</button>
          <button className="btn btn--ghost">Export Report</button>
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
            <h3>Transaction Volume — last 7 days</h3>
            <span className="text-muted">USD</span>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={VOLUME_SERIES} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#eef1f6" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    border: '1px solid #e5e7eb',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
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
            <h3>Deposit vs. Withdrawal</h3>
            <span className="text-muted">USD</span>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={FLOW_SERIES} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#eef1f6" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    border: '1px solid #e5e7eb',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="deposit" name="Deposit" fill="#2ecc71" radius={[4, 4, 0, 0]} />
                <Bar dataKey="withdrawal" name="Withdrawal" fill="#f39c12" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Recent Transactions</h3>
          <a href="#" onClick={(e) => e.preventDefault()}>View all</a>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Merchant</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {TRANSACTIONS.map((row) => (
                <tr key={row.id}>
                  <td><code>{row.id}</code></td>
                  <td>{row.merchant}</td>
                  <td className="numeric">{row.amount}</td>
                  <td>{row.type}</td>
                  <td>
                    <span className={`status-pill status-pill--${row.status.toLowerCase()}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="text-muted">{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
