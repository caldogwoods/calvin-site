import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PageLoading from './PageLoading';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoading />;
  }

  // Logged-out users go to the login page and come back here after they log in
  return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
}
