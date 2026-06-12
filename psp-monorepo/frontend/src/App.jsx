import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';

import MerchantLogin from './pages/merchant/Login.jsx';
import MerchantDashboard from './pages/merchant/Dashboard.jsx';

import AdminLogin from './pages/admin/Login.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';

import SuperAdminLogin from './pages/superadmin/Login.jsx';
import SuperAdminDashboard from './pages/superadmin/Dashboard.jsx';

import { useAuth } from './context/AuthContext.js';

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/merchant/login" replace />;
  if (user?.role === 'super_admin') return <Navigate to="/superadmin/dashboard" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/merchant/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      {/* Merchant Portal */}
      <Route path="/merchant/login" element={<MerchantLogin />} />
      <Route
        path="/merchant/dashboard"
        element={
          <ProtectedRoute allowedRole="merchant" portal="merchant">
            <Layout portal="merchant">
              <MerchantDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin Portal */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin" portal="admin">
            <Layout portal="admin">
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Super Admin Portal */}
      <Route path="/superadmin/login" element={<SuperAdminLogin />} />
      <Route
        path="/superadmin/dashboard"
        element={
          <ProtectedRoute allowedRole="super_admin" portal="superadmin">
            <Layout portal="superadmin">
              <SuperAdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
