import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import TabAnggota from './TabAnggota';
import TabMataKuliah from './TabMataKuliah';
import TabPengurus from './TabPengurus';

const TABS_DASAR = [
  { id: 'anggota', label: 'Anggota' },
  { id: 'matkul', label: 'Mata Kuliah' },
];

function KelasPage() {
  const { roles } = useAuth();
  const adalahKetuaKelas = roles.includes('KETUA_KELAS');
  const [tabAktif, setTabAktif] = useState('anggota');

  const tabs = adalahKetuaKelas
    ? [...TABS_DASAR, { id: 'pengurus', label: 'Pengurus' }]
    : TABS_DASAR;

  const idTabAktif = adalahKetuaKelas || tabAktif !== 'pengurus' ? tabAktif : 'anggota';

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTabAktif(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              idTabAktif === t.id
                ? 'bg-primary-500 text-white'
                : 'text-neutral-500 hover:text-primary-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {idTabAktif === 'anggota' && <TabAnggota />}
      {idTabAktif === 'matkul' && <TabMataKuliah />}
      {idTabAktif === 'pengurus' && adalahKetuaKelas && <TabPengurus />}
    </div>
  );
}

export default KelasPage;
