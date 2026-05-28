import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import type { UserRole } from '../features/auth/AuthContext';

interface Props {
  allowedRoles: UserRole[];
  redirectTo: string;
}

export default function RoleGuard({ allowedRoles, redirectTo }: Props) {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }
  return <Outlet />;
}
