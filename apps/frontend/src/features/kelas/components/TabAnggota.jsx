import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useMahasiswa from '../hooks/useMahasiswa';
import Badge from '../../../components/Badge';
import Pagination from '../../../components/Pagination';
import ModalMahasiswa from './ModalMahasiswa';
import ModalStatusMahasiswa from './ModalStatusMahasiswa';

const UKURAN_HALAMAN = 10;

const FILTER_STATUS = [
  { id: 'semua', label: 'Semua' },
  { id: 'aktif', label: 'Aktif' },
  { id: 'nonaktif', label: 'Nonaktif' },
];

function TabAnggota() {
  const { roles } = useAuth();
  const bolehKelola = roles.includes('KETUA_KELAS');
  const { data, loading, error, muatUlang } = useMahasiswa();
  const [halaman, setHalaman] = useState(1);
  const [kataCari, setKataCari] = useState('');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [modalDataTerbuka, setModalDataTerbuka] = useState(false);
  const [idDiedit, setIdDiedit] = useState(null);
  const [mahasiswaUbahStatus, setMahasiswaUbahStatus] = useState(null);

  const dataTersaring = data.filter((m) => {
    const cocokStatus =
      filterStatus === 'semua' ||
      (filterStatus === 'aktif' && m.aktif) ||
      (filterStatus === 'nonaktif' && !m.aktif);
    if (!cocokStatus) return false;
    const kunci = kataCari.trim().toLowerCase();
    if (!kunci) return true;
    return m.nama.toLowerCase().includes(kunci) || m.npm.toLowerCase().includes(kunci);
  });

  const totalHalaman = Math.max(1, Math.ceil(dataTersaring.length / UKURAN_HALAMAN));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const awal = (halamanAktif - 1) * UKURAN_HALAMAN;
  const dataHalamanIni = dataTersaring.slice(awal, awal + UKURAN_HALAMAN);

  function bukaTambah() {
    setIdDiedit(null);
    setModalDataTerbuka(true);
  }

  function bukaEdit(id) {
    setIdDiedit(id);
    setModalDataTerbuka(true);
  }

  function setelahSimpanData() {
    setModalDataTerbuka(false);
    setIdDiedit(null);
    muatUlang();
  }

  function setelahSimpanStatus() {
    setMahasiswaUbahStatus(null);
    muatUlang();
  }

  if (loading) return <p className="text-neutral-500">Memuat daftar mahasiswa...</p>;
  if (error) return <p className="text-sm text-danger-500">{error}</p>;

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="text"
              value={kataCari}
              onChange={(e) => {
                setKataCari(e.target.value);
                setHalaman(1);
              }}
              placeholder="Cari nama atau NPM..."
              className="w-full rounded-md border border-neutral-200 py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-0.5 rounded-md border border-neutral-200 bg-neutral-50 p-1 text-xs">
            {FILTER_STATUS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilterStatus(f.id);
                  setHalaman(1);
                }}
                className={`rounded-[8px] px-3 py-1.5 font-medium transition ${
                  filterStatus === f.id
                    ? 'bg-white text-primary-500 shadow-card'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {bolehKelola && (
          <button
            type="button"
            onClick={bukaTambah}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
          >
            <Plus size={16} /> Tambah Data
          </button>
        )}
      </div>

      {/* System_Design.md Bagian 7.4: daftar publik hanya menampilkan nama, NPM, dan status */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <th className="px-3 py-2.5">No</th>
              <th className="px-3 py-2.5">NPM</th>
              <th className="px-3 py-2.5">Nama Mahasiswa</th>
              <th className="px-3 py-2.5">Status</th>
              {bolehKelola && <th className="px-3 py-2.5 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {dataHalamanIni.length === 0 ? (
              <tr>
                <td
                  colSpan={bolehKelola ? 5 : 4}
                  className="px-3 py-6 text-center text-sm text-neutral-500"
                >
                  Tidak ada data mahasiswa yang sesuai.
                </td>
              </tr>
            ) : (
              dataHalamanIni.map((m, idx) => (
                <tr key={m.id} className="border-b border-neutral-200">
                  <td className="px-3 py-3 text-neutral-500">{awal + idx + 1}</td>
                  <td className="px-3 py-3 text-neutral-500">{m.npm}</td>
                  <td className="px-3 py-3 font-medium text-neutral-900">{m.nama}</td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => bolehKelola && setMahasiswaUbahStatus(m)}
                      disabled={!bolehKelola}
                      className={bolehKelola ? 'cursor-pointer' : 'cursor-default'}
                    >
                      <Badge variant={m.aktif ? 'aktif' : 'nonaktif'}>
                        {m.aktif ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </button>
                  </td>
                  {bolehKelola && (
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => bukaEdit(m.id)}
                        className="rounded-md border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-500 hover:bg-primary-100"
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        halaman={halamanAktif}
        totalHalaman={totalHalaman}
        totalData={dataTersaring.length}
        onGanti={setHalaman}
      />

      {bolehKelola && (
        <>
          <ModalMahasiswa
            open={modalDataTerbuka}
            id={idDiedit}
            onClose={() => setModalDataTerbuka(false)}
            onBerhasilSimpan={setelahSimpanData}
          />
          <ModalStatusMahasiswa
            open={Boolean(mahasiswaUbahStatus)}
            mahasiswa={mahasiswaUbahStatus}
            onClose={() => setMahasiswaUbahStatus(null)}
            onBerhasilSimpan={setelahSimpanStatus}
          />
        </>
      )}
    </div>
  );
}

export default TabAnggota;
