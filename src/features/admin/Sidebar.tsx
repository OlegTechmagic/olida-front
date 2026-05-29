import { Users, Building2, CreditCard, Settings, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useAuth } from '../auth/useAuth';
import { cn } from '../../lib/cn';

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary/15 text-primary'
      : 'text-foreground hover:bg-muted/40',
  );
}

export function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="flex h-full w-[240px] flex-col bg-card border-r border-border">
      <div className="flex h-16 items-center px-4">
        <Logo />
      </div>
      <div className="border-b border-border" />
      <nav className="flex flex-col gap-1 px-2 py-4">
        <NavLink to="/admin/members" className={navLinkClass}>
          <Users aria-hidden="true" className="h-4 w-4" />
          Members
        </NavLink>
        <NavLink to="/admin/locations" className={navLinkClass}>
          <Building2 aria-hidden="true" className="h-4 w-4" />
          Locations
        </NavLink>
        <NavLink to="/admin/memberships" className={navLinkClass}>
          <CreditCard aria-hidden="true" className="h-4 w-4" />
          Memberships
        </NavLink>
      </nav>
      <div className="border-b border-border" />
      <nav className="flex flex-col gap-1 px-2 py-4">
        <NavLink to="/admin/settings" className={navLinkClass}>
          <Settings aria-hidden="true" className="h-4 w-4" />
          Settings
        </NavLink>
      </nav>
      <div className="mt-auto px-2 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Log Out
        </button>
      </div>
    </aside>
  );
}
