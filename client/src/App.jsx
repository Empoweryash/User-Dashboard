import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registration from './pages/Registration';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import UserList from './pages/UserList';
import EditUser from './pages/EditUser';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import AuditLog from './pages/AuditLog';
import { AuthContext } from './context/AuthContext';
import { ToastContainer, Toast } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';

function App() {
  const { token } = useContext(AuthContext);
  const [toast, setToast] = useState({ show: false, message: '', variant: 'success' });

  useEffect(() => {
    const handler = (e) => {
      const { message, variant, duration } = e.detail || {};
      setToast({ show: true, message: message || '', variant: variant || 'success' });
      if (duration) setTimeout(() => setToast(t => ({ ...t, show: false })), duration);
    };
    window.addEventListener('app:show-toast', handler);
    return () => window.removeEventListener('app:show-toast', handler);
  }, []);

  return (
    <Router>
      <ToastContainer style={{ position: 'fixed', top: 16, right: 16, zIndex: 2147483647 }}>
        <Toast show={toast.show} onClose={() => setToast(t => ({ ...t, show: false }))} autohide delay={3000} bg={toast.variant}>
          <Toast.Header>
            <strong className="me-auto">{toast.variant === 'success' ? 'Success' : 'Info'}</strong>
          </Toast.Header>
          <Toast.Body className={toast.variant === 'danger' ? 'text-white' : ''}>{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
      <Routes>
        {/* Default route */}
        <Route 
          path="/" 
          element={token ? <Navigate to="/users" /> : <Navigate to="/login" />} 
        />

        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Registration /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

        {/* Protected routes */}
        <Route path="/users" element={<ProtectedRoute><UserList /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/audit" element={<ProtectedRoute><AuditLog /></ProtectedRoute>} />
        <Route path="/edit-user/:id" element={<ProtectedRoute><EditUser /></ProtectedRoute>} />

        {/* Fallback route */}
        <Route path="*" element={<h2 className="text-center mt-5">404 - Page Not Found</h2>} />
      </Routes>
    </Router>
  );
}

export default App;
