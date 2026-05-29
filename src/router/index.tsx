import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleGuard from '../components/RoleGuard';
import LoginPage from '../features/auth/LoginPage';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import CheckEmailPage from '../features/auth/CheckEmailPage';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';
import PasswordChangedPage from '../features/auth/PasswordChangedPage';
import AdminLayout from '../features/admin/AdminLayout';
import MembersPage from '../features/admin/MembersPage';
import LocationsPage from '../features/admin/locations/LocationsPage';
import LocationDetailPage from '../features/admin/locations/LocationDetailPage';
import MembershipsPage from '../features/admin/memberships/MembershipsPage';
import MembershipDetailPage from '../features/admin/memberships/MembershipDetailPage';
import SettingsStubPage from '../features/admin/SettingsStubPage';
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
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="members" replace /> },
              { path: 'members', element: <MembersPage /> },
              { path: 'locations', element: <LocationsPage /> },
              { path: 'locations/:id', element: <LocationDetailPage /> },
              { path: 'memberships', element: <MembershipsPage /> },
              { path: 'memberships/:id', element: <MembershipDetailPage /> },
              { path: 'settings', element: <SettingsStubPage /> },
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
