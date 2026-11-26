import { useOutletContext } from 'react-router-dom';
import KartuSambutan from './KartuSambutan';
import KalenderTugasMateri from './KalenderTugasMateri';

function DashboardPage() {
  const { dashboard, loadingDashboard, errorDashboard, muatUlangDashboard } = useOutletContext();

  if (loadingDashboard) {
    return <p className="text-neutral-500">Memuat data halaman utama...</p>;
  }

  if (errorDashboard) {
    return (
      <div className="text-sm text-danger-500">
        {errorDashboard}{' '}
        <button type="button" onClick={muatUlangDashboard} className="underline">
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
      <div className="space-y-4 md:col-span-2 md:space-y-6">
        <KartuSambutan />
        <KalenderTugasMateri kalender={dashboard?.kalender} />
      </div>
      <div className="space-y-4 md:space-y-6">
        <p className="text-sm text-neutral-400">
          Kartu jadwal hari ini, ringkasan kas, dan deadline terdekat akan
          ditambahkan pada Pull Request berikutnya di tahap ini.
        </p>
      </div>
    </div>
  );
}

export default DashboardPage;
