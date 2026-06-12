import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_TOKEN_KEY = 'psp.auth.token';
const STORAGE_USER_KEY = 'psp.auth.user';

export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  'http://localhost:8000/api/v1';

const AuthContext = createContext(null);

function safeParse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY) || null);
  const [user, setUser] = useState(() => safeParse(localStorage.getItem(STORAGE_USER_KEY)));

  useEffect(() => {
    if (token) localStorage.setItem(STORAGE_TOKEN_KEY, token);
    else localStorage.removeItem(STORAGE_TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_USER_KEY);
  }, [user]);

  const login = useCallback((nextToken, userData) => {
    setToken(nextToken);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
  }, []);

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
      if (token) headers.Authorization = `Bearer ${token}`;

      const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
      const response = await fetch(url, { ...options, headers });

      // Universal 401 interceptor — bounce back to portal login.
      if (response.status === 401) {
        const role = user?.role;
        logout();
        const target =
          role === 'super_admin'
            ? '/superadmin/login'
            : role === 'admin'
            ? '/admin/login'
            : '/merchant/login';
        if (typeof window !== 'undefined' && window.location.pathname !== target) {
          window.location.assign(target);
        }
      }

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      return { ok: response.ok, status: response.status, payload };
    },
    [token, user, logout]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      apiFetch,
    }),
    [user, token, login, logout, apiFetch]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

export default AuthContext;
