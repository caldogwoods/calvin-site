import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PageLoading from './PageLoading';
import AuthLayout from '../ui/AuthLayout';
import styles from './styles/Auth.module.css';

// Like ProtectedRoute, but the user must also be an admin (see AuthContext).
// Logged-out users go to the login page and come back here after they log in.
export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <AuthLayout
        title="No access"
        footer={<Link to="/media-reviews">← Back to Media Reviews</Link>}
      >
        <p>This page is only for the site admin.</p>
        {/* Shown so the admin can copy it into REACT_APP_ADMIN_USER_IDS */}
        <p className={styles.userId}>
          Your user id: <code>{user.id}</code>
        </p>
      </AuthLayout>
    );
  }

  return children;
}
