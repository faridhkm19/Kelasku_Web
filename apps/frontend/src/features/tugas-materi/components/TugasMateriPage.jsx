import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useTugas from '../hooks/useTugas';
import useMateri from '../hooks/useMateri';
import useMataKuliahRingkas from '../hooks/useMataKuliahRingkas';
import { hapusTugas } from '../api/tugasApi';
import { hapusMateri } from '../api/materiApi';
import FilterBar from './FilterBar';
import Kalender from './Kalender';
import DaftarTugasMateri, { bolehKelolaMatkul } from './DaftarTugasMateri';
import ModalTugas from './ModalTugas';
import ModalMateri from './ModalMateri';

function TugasMateriPage() {
  const { roles, userId } = useAuth();
  const [searchParams] = useSearchParams();
  const [matkulId, setMatkulId] = useState(() => searchParams.get('matkul') || 'semua');
  const [jenis, setJenis] = useState('semua');
  const [tanggalDipilih, setTanggalDipilih] = useState(null);

  const [modalTugasTerbuka, setModalTugasTerbuka] = useState(false);
  const [tugasDiedit, setTugasDiedit] = useState(null);
  const [modalMateriTerbuka, setModalMateriTerbuka] = useState(false);
  const [materiDiedit, setMateriDiedit] = useState(null);
  const [errorHapus, setErrorHapus] = useState('');

  const { data: daftarMataKuliah } = useMataKuliahRingkas();

  const matkulBolehDikelola = daftarMataKuliah.filter((mk) =>
    bolehKelolaMatkul(mk.id, roles, userId, daftarMataKuliah),
  );

  const paramsTugas = {};
  if (matkulId !== 'semua') paramsTugas.matkul = matkulId;
  if (jenis === 'tugas') paramsTugas.kategori = 'TUGAS';
  if (jenis === 'ujian') paramsTugas.kategori = 'UJIAN';

  const paramsMateri = {};
  if (matkulId !== 'semua') paramsMateri.matkul = matkulId;

  const tampilkanTugas = jenis !== 'materi';
  const tampilkanMateri = jenis === 'semua' || jenis === 'materi';

  const {
    data: dataTugas,
    loading: loadingTugas,
    error: errorTugas,
    muatUlang: muatUlangTugas,
  } = useTugas(tampilkanTugas ? paramsTugas : null);
  const {
    data: dataMateri,
    loading: loadingMateri,
    error: errorMateri,
    muatUlang: muatUlangMateri,
  } = useMateri(tampilkanMateri ? paramsMateri : null);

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

  function bukaTambahTugas() {
    setTugasDiedit(null);
    setModalTugasTerbuka(true);
  }

  function bukaEditTugas(tugas) {
    setTugasDiedit(tugas);
    setModalTugasTerbuka(true);
  }

  function setelahSimpanTugas() {
    setModalTugasTerbuka(false);
    setTugasDiedit(null);
    muatUlangTugas();
  }

  function bukaTambahMateri() {
    setMateriDiedit(null);
    setModalMateriTerbuka(true);
  }

  function bukaEditMateri(materi) {
    setMateriDiedit(materi);
    setModalMateriTerbuka(true);
  }

  function setelahSimpanMateri() {
    setModalMateriTerbuka(false);
    setMateriDiedit(null);
    muatUlangMateri();
  }

  async function handleHapusTugas(tugas) {
    const yakin = window.confirm(
      `Hapus tugas "${tugas.judul}"? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!yakin) return;

    setErrorHapus('');
    try {
      await hapusTugas(tugas.id);
      muatUlangTugas();
    } catch (err) {
      setErrorHapus(err.response?.data?.error?.message || 'Gagal menghapus tugas.');
    }
  }

  async function handleHapusMateri(materi) {
    const yakin = window.confirm(
      `Hapus materi "${materi.judul}"? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!yakin) return;

    setErrorHapus('');
    try {
      await hapusMateri(materi.id);
      muatUlangMateri();
    } catch (err) {
      setErrorHapus(err.response?.data?.error?.message || 'Gagal menghapus materi.');
    }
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
          {matkulBolehDikelola.length > 0 && (
            <div className="mb-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={bukaTambahTugas}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md border border-primary-200 bg-white px-4 py-2 text-sm font-semibold text-primary-500 transition hover:bg-primary-50"
              >
                <Plus size={16} /> Tambah Tugas
              </button>
              <button
                type="button"
                onClick={bukaTambahMateri}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-600"
              >
                <Plus size={16} /> Tambah Materi
              </button>
            </div>
          )}

          {errorHapus && (
            <p className="mb-3 rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">
              {errorHapus}
            </p>
          )}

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
              roles={roles}
              userId={userId}
              daftarMataKuliah={daftarMataKuliah}
              onEditTugas={bukaEditTugas}
              onEditMateri={bukaEditMateri}
              onHapusTugas={handleHapusTugas}
              onHapusMateri={handleHapusMateri}
            />
          )}
        </div>
      </div>

      {matkulBolehDikelola.length > 0 && (
        <>
          <ModalTugas
            open={modalTugasTerbuka}
            data={tugasDiedit}
            matkulPilihan={matkulBolehDikelola}
            onClose={() => setModalTugasTerbuka(false)}
            onBerhasilSimpan={setelahSimpanTugas}
          />
          <ModalMateri
            open={modalMateriTerbuka}
            data={materiDiedit}
            matkulPilihan={matkulBolehDikelola}
            onClose={() => setModalMateriTerbuka(false)}
            onBerhasilSimpan={setelahSimpanMateri}
          />
        </>
      )}
    </div>
  );
}

export default TugasMateriPage;
