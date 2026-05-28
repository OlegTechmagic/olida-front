import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-4">
        <div className="min-h-[calc(100vh-2rem)] rounded-2xl bg-card border border-border">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
