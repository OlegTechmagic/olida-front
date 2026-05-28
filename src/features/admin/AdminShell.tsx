import { Outlet } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export default function AdminShell() {
  const { user, logout } = useAuth();
  return (
    <div>
      <header style={{ padding: '12px 24px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between' }}>
        <strong>Olida RM — Admin</strong>
        <span>
          {user?.firstName} {user?.lastName} ({user?.role})
          {' · '}
          <button onClick={logout} style={{ cursor: 'pointer' }}>Sign out</button>
        </span>
      </header>
      <main style={{ padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}
