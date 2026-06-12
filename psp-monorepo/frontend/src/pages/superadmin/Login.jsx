import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, useAuth } from '../../context/AuthContext.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SuperAdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onChange = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
    if (serverError) setServerError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim().toLowerCase(), password: form.password }),
      });
      const payload = await res.json().catch(() => null);

      if (!res.ok || !payload?.success) {
        setServerError(payload?.message || 'Login failed. Please try again.');
        return;
      }
      const { access_token, user } = payload.data || {};
      if (user.role !== 'super_admin') {
        setServerError('This account is not authorized for the Super Admin portal.');
        return;
      }
      login(access_token, user);
      navigate('/superadmin/dashboard', { replace: true });
    } catch (err) {
      setServerError('Network error. Is the backend running?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-canvas auth-canvas--superadmin">
      <div className="auth-card">
        <div className="auth-card__brand">
          <div className="auth-card__logo auth-card__logo--super">S</div>
          <h1 className="auth-card__title">Super Admin Portal</h1>
          <p className="auth-card__subtitle">Multi-tenant ecosystem controls</p>
        </div>

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          {serverError && <div className="auth-alert auth-alert--danger" role="alert">{serverError}</div>}

          <div className="auth-field">
            <label htmlFor="s-email">Email</label>
            <input
              id="s-email"
              type="email"
              autoComplete="email"
              placeholder="superadmin@test.com"
              value={form.email}
              onChange={onChange('email')}
              className={errors.email ? 'auth-input auth-input--invalid' : 'auth-input'}
            />
            {errors.email && <span className="auth-error">{errors.email}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="s-pass">Password</label>
            <input
              id="s-pass"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={onChange('password')}
              className={errors.password ? 'auth-input auth-input--invalid' : 'auth-input'}
            />
            {errors.password && <span className="auth-error">{errors.password}</span>}
          </div>

          <button className="auth-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>

          <div className="auth-portal-links">
            <span>Other portals:</span>
            <a href="/merchant/login">Merchant</a>
            <span aria-hidden="true">·</span>
            <a href="/admin/login">Admin</a>
          </div>
        </form>
      </div>
    </div>
  );
}
