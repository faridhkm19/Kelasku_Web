import { useState } from 'react';
import { KeyRound, Search, X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useUsers from '../hooks/useUsers';
import Badge from '../../../components/Badge';
import { formatNamaPeran } from '../utils/peran';
import ModalResetPassword from './ModalResetPassword';

function TabPengurus() {
  const { userId } = useAuth();
  const { data, loading, error } = useUsers();
  const [kataCari, setKataCari] = useState('');
  const [userDireset, setUserDireset] = useState(null);
  const [pesanSukses, setPesanSukses] = useState('');

  const dataTersaring = data.filter((u) => {
    const kunci = kataCari.trim().toLowerCase();
    if (!kunci) return true;
    const namaCocok = u.nama.toLowerCase().includes(kunci);
    const peranCocok = (u.roles || []).some((r) =>
      formatNamaPeran(r).toLowerCase().includes(kunci),
    );
    return namaCocok || peranCocok;
  });

  function setelahReset(_pesan, user) {
    setUserDireset(null);
    setPesanSukses(
      `Kata sandi untuk "${user.nama}" berhasil direset. Pengguna wajib menggantinya saat login berikutnya.`,
    );
  }

  if (loading) return <p className="text-neutral-500">Memuat daftar pengurus...</p>;
  if (error) return <p className="text-sm text-danger-500">{error}</p>;

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={kataCari}
            onChange={(e) => setKataCari(e.target.value)}
            placeholder="Cari nama atau peran..."
            className="w-full rounded-md border border-neutral-200 py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
        </div>
        <p className="text-xs text-neutral-500">
          Gunakan fitur ini apabila pengurus lupa kata sandi atau akunnya terkunci.
        </p>
      </div>

      {pesanSukses && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-md bg-success-50 px-3 py-2 text-sm text-success-700">
          <span>{pesanSukses}</span>
          <button
            type="button"
            onClick={() => setPesanSukses('')}
            aria-label="Tutup pemberitahuan"
            className="shrink-0 rounded p-0.5 hover:bg-success-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <th className="px-3 py-2.5">No</th>
              <th className="px-3 py-2.5">Nama Pengurus</th>
              <th className="px-3 py-2.5">Peran</th>
              <th className="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {dataTersaring.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm text-neutral-500">
                  Tidak ada akun pengurus yang sesuai.
                </td>
              </tr>
            ) : (
              dataTersaring.map((u, idx) => (
                <tr key={u.id} className="border-b border-neutral-200">
                  <td className="px-3 py-3 text-neutral-500">{idx + 1}</td>
                  <td className="px-3 py-3 font-medium text-neutral-900">
                    {u.nama}
                    {u.id === userId && (
                      <span className="ml-2 text-xs font-normal text-neutral-500">(Anda)</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(u.roles || []).map((role) => (
                        <Badge key={role} variant="materi">
                          {formatNamaPeran(role)}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setPesanSukses('');
                        setUserDireset(u);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-500 hover:bg-primary-100"
                    >
                      <KeyRound size={14} />
                      <span>Reset Sandi</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalResetPassword
        open={Boolean(userDireset)}
        user={userDireset}
        onClose={() => setUserDireset(null)}
        onBerhasilReset={setelahReset}
      />
    </div>
  );
}

export default TabPengurus;
