import { useState } from 'react';
import TabAnggota from './TabAnggota';

const TABS = [
  { id: 'anggota', label: 'Anggota' },
  { id: 'matkul', label: 'Mata Kuliah' },
];

function KelasPage() {
  const [tabAktif, setTabAktif] = useState('anggota');

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTabAktif(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              tabAktif === t.id
                ? 'bg-primary-500 text-white'
                : 'text-neutral-500 hover:text-primary-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tabAktif === 'anggota' ? (
        <TabAnggota />
      ) : (
        <p className="text-sm text-neutral-400">
          Tab Mata Kuliah akan dibangun pada Pull Request berikutnya di
          tahap ini.
        </p>
      )}
    </div>
  );
}

export default KelasPage;
