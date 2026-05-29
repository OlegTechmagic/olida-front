import { Outlet } from 'react-router-dom';
import { MemberSidebar } from './MemberSidebar';

export default function MemberLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <MemberSidebar />
      <main className="flex-1 p-4">
        <div className="min-h-[calc(100vh-2rem)] rounded-2xl bg-card border border-border">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
