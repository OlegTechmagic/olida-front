import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
