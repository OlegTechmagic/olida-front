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
import MemberLayout from '../features/members/MemberLayout';
import ProfilePage from '../features/members/ProfilePage';
import BrowseLocationsPage from '../features/members/BrowseLocationsPage';
import LocationBrowseDetailPage from '../features/members/LocationBrowseDetailPage';
import BookRoomPage from '../features/members/BookRoomPage';
import MyBookingsPage from '../features/members/MyBookingsPage';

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
        element: <RoleGuard allowedRoles={['super_admin', 'region_admin']} redirectTo="/portal/profile" />,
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
            element: <MemberLayout />,
            children: [
              { index: true, element: <Navigate to="profile" replace /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'locations', element: <BrowseLocationsPage /> },
              { path: 'locations/:id', element: <LocationBrowseDetailPage /> },
              { path: 'locations/:id/book/:roomId', element: <BookRoomPage /> },
              { path: 'bookings', element: <MyBookingsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to="/admin" replace /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
