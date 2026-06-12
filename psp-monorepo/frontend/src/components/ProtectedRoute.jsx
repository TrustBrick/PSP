import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

const ROLE_TO_DASHBOARD = {
  merchant: '/merchant/dashboard',
  admin: '/admin/dashboard',
  super_admin: '/superadmin/dashboard',
};

const PORTAL_TO_LOGIN = {
  merchant: '/merchant/login',
  admin: '/admin/login',
  superadmin: '/superadmin/login',
};

export default function ProtectedRoute({ children, allowedRole, portal }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const loginPath = PORTAL_TO_LOGIN[portal] || '/merchant/login';
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }

  // Role mismatch: bounce user to their proper dashboard.
  if (allowedRole && user?.role !== allowedRole) {
    const correct = ROLE_TO_DASHBOARD[user?.role] || '/merchant/login';
    return <Navigate to={correct} replace />;
  }

  return children;
}
