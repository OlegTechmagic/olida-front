import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleGuard from '../components/RoleGuard';
import LoginPage from '../features/auth/LoginPage';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import CheckEmailPage from '../features/auth/CheckEmailPage';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';
import PasswordChangedPage from '../features/auth/PasswordChangedPage';
import AdminShell from '../features/admin/AdminShell';
import MembersPage from '../features/admin/MembersPage';
import MembersShell from '../features/members/MembersShell';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/forgot-password/check-email', element: <CheckEmailPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/reset-password/done', element: <PasswordChangedPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleGuard allowedRoles={['super_admin', 'region_admin']} redirectTo="/portal/dashboard" />,
        children: [
          {
            path: '/admin',
            element: <AdminShell />,
            children: [
              { index: true, element: <Navigate to="members" replace /> },
              { path: 'members', element: <MembersPage /> },
              { path: 'locations', element: <div>Locations (Phase 3)</div> },
              { path: 'memberships', element: <div>Memberships (Phase 4)</div> },
            ],
          },
        ],
      },
      {
        element: <RoleGuard allowedRoles={['member']} redirectTo="/admin/members" />,
        children: [
          {
            path: '/portal',
            element: <MembersShell />,
            children: [
              { index: true, element: <Navigate to="dashboard" replace /> },
              { path: 'dashboard', element: <div>Dashboard (Phase 5)</div> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to="/admin" replace /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
