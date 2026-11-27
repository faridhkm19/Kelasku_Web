import { useState } from 'react';
import { Users } from 'lucide-react';
import useMataKuliahRingkas from '../hooks/useMataKuliahRingkas';
import useKelompok from '../hooks/useKelompok';
import KartuKelompok from './KartuKelompok';

function KelompokPage() {
  const { data: daftarMataKuliah, loading: loadingMatkul } = useMataKuliahRingkas();
  const [matkulDipilih, setMatkulDipilih] = useState('');

  const matkulId =
    matkulDipilih || (daftarMataKuliah.length > 0 ? String(daftarMataKuliah[0].id) : '');

  const { terkunci, kelompok, loading, error } = useKelompok(matkulId || null);

  if (loadingMatkul) return <p className="text-neutral-500">Memuat daftar mata kuliah...</p>;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 rounded-lg bg-white p-4 shadow-card sm:flex-row sm:items-center sm:gap-3 md:mb-6 md:p-6">
        <label htmlFor="kelompok-matkul" className="text-sm font-medium text-neutral-700">
          Pilih Mata Kuliah:
        </label>
        <select
          id="kelompok-matkul"
          value={matkulId}
          onChange={(e) => setMatkulDipilih(e.target.value)}
          className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
        >
          {daftarMataKuliah.map((mk) => (
            <option key={mk.id} value={mk.id}>
              {mk.nama}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-neutral-500">Memuat data kelompok...</p>}
      {error && <p className="text-sm text-danger-500">{error}</p>}

      {!loading && !error && kelompok.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg bg-white px-4 py-12 text-center shadow-card md:p-16">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-500">
            <Users size={24} />
          </div>
          <p className="text-sm font-medium text-neutral-700">
            Belum ada hasil pembagian kelompok untuk mata kuliah ini.
          </p>
        </div>
      )}

      {!loading && !error && kelompok.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {kelompok.map((k) => (
            <KartuKelompok key={k.id} kelompok={k} terkunci={terkunci} />
          ))}
        </div>
      )}
    </div>
  );
}

export default KelompokPage;
