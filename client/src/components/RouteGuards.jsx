import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Must be logged in (any role)
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/signin" replace />;
}

// Must be an admin
export function AdminRoute() {
  const { isAdmin, isAuthenticated, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}