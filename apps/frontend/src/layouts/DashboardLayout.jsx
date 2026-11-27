import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import useDashboard from '../features/dashboard/hooks/useDashboard';
import PanelNotifikasi from '../features/dashboard/components/PanelNotifikasi';

function DashboardLayout() {
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  const [notifikasiTerbuka, setNotifikasiTerbuka] = useState(false);
  const { data, loading, error, muatUlang } = useDashboard();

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
        <Header
          onToggleSidebar={() => setSidebarTerbuka((v) => !v)}
          notifikasi={data?.notifikasi ?? []}
          onBukaNotifikasi={() => setNotifikasiTerbuka(true)}
        />
        <main className="flex-1 p-4 md:p-6">
          <Outlet context={{ dashboard: data, loadingDashboard: loading, errorDashboard: error, muatUlangDashboard: muatUlang }} />
        </main>
      </div>

      <PanelNotifikasi
        notifikasi={data?.notifikasi ?? []}
        open={notifikasiTerbuka}
        onClose={() => setNotifikasiTerbuka(false)}
      />
    </div>
  );
}

export default DashboardLayout;
