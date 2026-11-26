import { NavLink } from 'react-router-dom';
import { Home, User, Users, Wallet, ClipboardList } from 'lucide-react';
import logoKelasku from '../assets/logo-kelasku.png';

// Urutan menu disesuaikan dengan referensi-ui dari atas ke bawah
const MENU = [
  { to: '/', label: 'Halaman Utama', icon: Home },
  { to: '/kelas', label: 'Profile dan Anggota', icon: User },
  { to: '/kelompok', label: 'Kelompok', icon: Users },
  { to: '/kas', label: 'Kas Kelas', icon: Wallet },
  { to: '/tugas-materi', label: 'Tugas dan Materi', icon: ClipboardList },
];

// eslint-disable-next-line react/prop-types
function Sidebar({ onNavigate }) {
  return (
    <aside className="flex h-full w-20 flex-col items-center gap-2 bg-primary-500 py-6">
      <div className="mb-6 flex h-10 w-10 items-center justify-center overflow-hidden rounded-md bg-white p-1">
        <img
          src={logoKelasku}
          alt="Logo KelasKu"
          className="h-full w-full object-contain"
        />
      </div>
      {MENU.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          aria-label={label}
          title={label}
          className={({ isActive }) =>
            `flex h-10 w-10 items-center justify-center rounded-md transition ${
              isActive ? 'bg-white text-primary-500' : 'text-white hover:bg-primary-600'
            }`
          }
        >
          <Icon size={20} />
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;
