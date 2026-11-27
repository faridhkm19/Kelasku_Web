import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useMataKuliah from '../hooks/useMataKuliah';
import { hapusMataKuliah } from '../api/mataKuliahApi';
import ModalMataKuliah from './ModalMataKuliah';

function TabMataKuliah() {
  const { roles } = useAuth();
  const bolehKelola = roles.includes('KETUA_KELAS');
  const { data, loading, error, muatUlang } = useMataKuliah();
  const [kataCari, setKataCari] = useState('');
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [dataDiedit, setDataDiedit] = useState(null);
  const [errorHapus, setErrorHapus] = useState('');

  const dataTersaring = data.filter((mk) => {
    const kunci = kataCari.trim().toLowerCase();
    if (!kunci) return true;
    return (
      mk.kode.toLowerCase().includes(kunci) ||
      mk.nama.toLowerCase().includes(kunci) ||
      mk.dosen.toLowerCase().includes(kunci)
    );
  });

  function bukaTambah() {
    setDataDiedit(null);
    setModalTerbuka(true);
  }

  function bukaEdit(mk) {
    setDataDiedit(mk);
    setModalTerbuka(true);
  }

  function setelahSimpan() {
    setModalTerbuka(false);
    setDataDiedit(null);
    muatUlang();
  }

  async function handleHapus(mk) {
    // NFR-13, Architecture.md Bagian 9: konfirmasi sebelum tindakan permanen
    const yakin = window.confirm(
      `Hapus mata kuliah "${mk.nama}"? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!yakin) return;

    setErrorHapus('');
    try {
      await hapusMataKuliah(mk.id);
      muatUlang();
    } catch (err) {
      setErrorHapus(err.response?.data?.error?.message || 'Gagal menghapus mata kuliah.');
    }
  }

  if (loading) return <p className="text-neutral-500">Memuat daftar mata kuliah...</p>;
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
            placeholder="Cari kode, mata kuliah, atau dosen..."
            className="w-full rounded-md border border-neutral-200 py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
        </div>

        {bolehKelola && (
          <button
            type="button"
            onClick={bukaTambah}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
          >
            <Plus size={16} /> Tambah Mata Kuliah
          </button>
        )}
      </div>

      {errorHapus && (
        <p className="mb-3 rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">
          {errorHapus}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <th className="px-3 py-2.5">Kode</th>
              <th className="px-3 py-2.5">Nama</th>
              <th className="px-3 py-2.5">Dosen</th>
              <th className="px-3 py-2.5">PJ</th>
              <th className="px-3 py-2.5">Jadwal</th>
              <th className="px-3 py-2.5">Ruang</th>
              {bolehKelola && <th className="px-3 py-2.5 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {dataTersaring.length === 0 ? (
              <tr>
                <td
                  colSpan={bolehKelola ? 7 : 6}
                  className="px-3 py-6 text-center text-sm text-neutral-500"
                >
                  Tidak ada data mata kuliah yang sesuai.
                </td>
              </tr>
            ) : (
              dataTersaring.map((mk) => (
                <tr key={mk.id} className="border-b border-neutral-200">
                  <td className="px-3 py-3 text-neutral-500">{mk.kode}</td>
                  <td className="px-3 py-3 font-medium text-neutral-900">{mk.nama}</td>
                  <td className="px-3 py-3 text-neutral-500">{mk.dosen}</td>
                  <td className="px-3 py-3 text-neutral-500">
                    {mk.pjNama ?? 'Belum ditetapkan'}
                  </td>
                  <td className="px-3 py-3 text-neutral-500">
                    {mk.hari}, {mk.jamMulai}-{mk.jamSelesai}
                  </td>
                  <td className="px-3 py-3 text-neutral-500">{mk.ruang}</td>
                  {bolehKelola && (
                    <td className="px-3 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => bukaEdit(mk)}
                          className="rounded-md border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-500 hover:bg-primary-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapus(mk)}
                          className="rounded-md px-3 py-1 text-xs font-medium text-danger-500 hover:bg-danger-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {bolehKelola && (
        <ModalMataKuliah
          open={modalTerbuka}
          data={dataDiedit}
          onClose={() => setModalTerbuka(false)}
          onBerhasilSimpan={setelahSimpan}
        />
      )}
    </div>
  );
}

export default TabMataKuliah;
