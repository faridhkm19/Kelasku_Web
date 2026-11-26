import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

function DashboardLayout() {
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {sidebarTerbuka && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarTerbuka(false)}
            aria-hidden="true"
          />
          <div className="relative z-10">
            <Sidebar onNavigate={() => setSidebarTerbuka(false)} />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <Header onToggleSidebar={() => setSidebarTerbuka((v) => !v)} />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
