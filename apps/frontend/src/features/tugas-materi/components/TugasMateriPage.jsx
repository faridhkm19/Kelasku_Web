import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useTugas from '../hooks/useTugas';
import useMateri from '../hooks/useMateri';
import useMataKuliahRingkas from '../hooks/useMataKuliahRingkas';
import FilterBar from './FilterBar';
import Kalender from './Kalender';
import DaftarTugasMateri from './DaftarTugasMateri';

function TugasMateriPage() {
  const [searchParams] = useSearchParams();
  const [matkulId, setMatkulId] = useState(() => searchParams.get('matkul') || 'semua');
  const [jenis, setJenis] = useState('semua');
  const [tanggalDipilih, setTanggalDipilih] = useState(null);

  const { data: daftarMataKuliah } = useMataKuliahRingkas();

  const paramsTugas = {};
  if (matkulId !== 'semua') paramsTugas.matkul = matkulId;
  if (jenis === 'tugas') paramsTugas.kategori = 'TUGAS';
  if (jenis === 'ujian') paramsTugas.kategori = 'UJIAN';

  const paramsMateri = {};
  if (matkulId !== 'semua') paramsMateri.matkul = matkulId;

  const tampilkanTugas = jenis !== 'materi';
  const tampilkanMateri = jenis === 'semua' || jenis === 'materi';

  const { data: dataTugas, loading: loadingTugas, error: errorTugas } = useTugas(
    tampilkanTugas ? paramsTugas : null,
  );
  const { data: dataMateri, loading: loadingMateri, error: errorMateri } = useMateri(
    tampilkanMateri ? paramsMateri : null,
  );

  const tugasTampil = tampilkanTugas ? dataTugas : [];
  const materiTampil = tampilkanMateri ? dataMateri : [];

  function gantiMatkul(nilai) {
    setMatkulId(nilai);
    setTanggalDipilih(null);
  }

  function gantiJenis(nilai) {
    setJenis(nilai);
    setTanggalDipilih(null);
  }

  return (
    <div>
      <FilterBar
        daftarMataKuliah={daftarMataKuliah}
        matkulId={matkulId}
        onGantiMatkul={gantiMatkul}
        jenis={jenis}
        onGantiJenis={gantiJenis}
      />

      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Kalender
            tugas={tugasTampil}
            materi={materiTampil}
            tanggalDipilih={tanggalDipilih}
            onPilihTanggal={setTanggalDipilih}
          />
        </div>
        <div className="lg:col-span-5">
          {(loadingTugas || loadingMateri) && <p className="text-neutral-500">Memuat data...</p>}
          {(errorTugas || errorMateri) && (
            <p className="text-sm text-danger-500">{errorTugas || errorMateri}</p>
          )}
          {!loadingTugas && !loadingMateri && !errorTugas && !errorMateri && (
            <DaftarTugasMateri
              tugas={tugasTampil}
              materi={materiTampil}
              tanggalDipilih={tanggalDipilih}
              onResetTanggal={() => setTanggalDipilih(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default TugasMateriPage;
