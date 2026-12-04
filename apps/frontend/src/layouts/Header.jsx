import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, HelpCircle, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { saringNotifikasi } from '../utils/notifikasi';
import ModalFaq from '../components/ModalFaq';
import TombolNotifikasiPush from '../features/dashboard/components/TombolNotifikasiPush';

const JUDUL_HALAMAN = {
  '/': 'Halaman Utama',
  '/kelas': 'Profile dan Anggota',
  '/tugas-materi': 'Tugas dan Materi',
  '/kelompok': 'Kelompok',
  '/kas': 'Kas Kelas',
};

// eslint-disable-next-line react/prop-types
function Header({ onToggleSidebar, notifikasi, onBukaNotifikasi }) {
  const { isLoggedIn, roles, logout } = useAuth();
  const location = useLocation();
  const [menuProfilTerbuka, setMenuProfilTerbuka] = useState(false);
  const [faqTerbuka, setFaqTerbuka] = useState(false);

  const judul = JUDUL_HALAMAN[location.pathname] || 'KelasKu';
  const { tugasBaru } = saringNotifikasi(notifikasi);
  const jumlahBelumDilihat = tugasBaru.length;

  function handleKeluar() {
    logout();
    setMenuProfilTerbuka(false);
  }

  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 items-center justify-center rounded-md text-neutral-500 md:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <p className="text-sm text-neutral-500">Halo!</p>
          <h1 className="text-xl font-bold text-neutral-900 md:text-2xl">{judul}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFaqTerbuka(true)}
          aria-label="Bantuan"
          title="Bantuan & FAQ"
          className="flex h-10 w-10 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
        >
          <HelpCircle size={20} />
        </button>
        <button
          type="button"
          onClick={onBukaNotifikasi}
          aria-label="Notifikasi"
          className="relative flex h-10 w-10 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
        >
          <Bell size={20} />
          {jumlahBelumDilihat > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary-500 px-1 text-[10px] font-bold text-white">
              {jumlahBelumDilihat}
            </span>
          )}
        </button>
        <TombolNotifikasiPush />

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuProfilTerbuka((v) => !v)}
            aria-label="Profil pengguna"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700"
          >
            {isLoggedIn ? roles[0]?.charAt(0) : 'A'}
          </button>

          {menuProfilTerbuka && (
            <div className="absolute right-0 z-30 mt-2 w-48 rounded-lg border border-neutral-200 bg-white py-2 shadow-modal">
              {isLoggedIn ? (
                <>
                  <p className="px-4 py-1 text-xs uppercase tracking-wide text-neutral-500">
                    {roles.join(', ')}
                  </p>
                  <button
                    type="button"
                    onClick={handleKeluar}
                    className="block w-full px-4 py-2 text-left text-sm text-danger-500 hover:bg-danger-50"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuProfilTerbuka(false)}
                  className="block px-4 py-2 text-sm text-primary-500 hover:bg-primary-50"
                >
                  Masuk sebagai Pengurus
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <ModalFaq open={faqTerbuka} onClose={() => setFaqTerbuka(false)} />
    </header>
  );
}

export default Header;
