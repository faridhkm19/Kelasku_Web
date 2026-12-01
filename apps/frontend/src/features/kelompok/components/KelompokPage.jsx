import { useState } from 'react';
import { Lock, Shuffle, Unlock, Users } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useMataKuliahRingkas from '../hooks/useMataKuliahRingkas';
import useKelompok from '../hooks/useKelompok';
import useMahasiswaAktif from '../hooks/useMahasiswaAktif';
import { bukaKunciKelompok, kunciKelompok, spinKelompok } from '../api/kelompokApi';
import KartuKelompok from './KartuKelompok';
import ModalKonfigurasiSpin from './ModalKonfigurasiSpin';
import ModalSpinAnimasi from './ModalSpinAnimasi';
import ModalKonfirmasi from '../../../components/ModalKonfirmasi';

const KONFIGURASI_AKSI_KUNCI = {
  kunci: {
    judul: 'Kunci Hasil Kelompok',
    pesan: 'Kunci hasil pembagian kelompok untuk mata kuliah ini?',
    catatan:
      'Setelah dikunci, hasil dapat dilihat oleh seluruh anggota kelas dan tidak dapat diacak ulang sampai kunci dibuka kembali.',
    labelKonfirmasi: 'Ya, Kunci Hasil',
    aksi: kunciKelompok,
    pesanFallback: 'Gagal mengunci hasil kelompok.',
  },
  'buka-kunci': {
    judul: 'Buka Kunci Hasil Kelompok',
    pesan: 'Buka kunci hasil pembagian kelompok untuk mata kuliah ini?',
    catatan:
      'Setelah kunci dibuka, hasil kelompok dapat diacak ulang dan disembunyikan dari anggota sampai dikunci kembali.',
    labelKonfirmasi: 'Ya, Buka Kunci',
    aksi: bukaKunciKelompok,
    pesanFallback: 'Gagal membuka kunci hasil kelompok.',
  },
};

// FR-35, System_Design.md Bagian 7.1: PJ hanya mengelola mata kuliah miliknya; Ketua Kelas boleh semua
function bolehKelolaMatkul(matkulId, roles, userId, daftarMataKuliah) {
  if (roles.includes('KETUA_KELAS')) return true;
  if (!roles.includes('PJ')) return false;
  const mk = daftarMataKuliah.find((m) => m.id === Number(matkulId));
  return mk?.pjId === userId;
}

function KelompokPage() {
  const { roles, userId } = useAuth();
  const { data: daftarMataKuliah, loading: loadingMatkul } = useMataKuliahRingkas();
  const { data: mahasiswaAktif } = useMahasiswaAktif();
  const [matkulDipilih, setMatkulDipilih] = useState('');
  const [modalKonfigurasiTerbuka, setModalKonfigurasiTerbuka] = useState(false);
  const [konfigurasiSpin, setKonfigurasiSpin] = useState(null);
  const [konfirmasiAksi, setKonfirmasiAksi] = useState(null);
  const [errorKunci, setErrorKunci] = useState('');
  const [mengunci, setMengunci] = useState(false);

  const matkulId =
    matkulDipilih || (daftarMataKuliah.length > 0 ? String(daftarMataKuliah[0].id) : '');

  const { terkunci, kelompok, loading, error, muatUlang } = useKelompok(matkulId || null);

  const bolehKelola = matkulId
    ? bolehKelolaMatkul(matkulId, roles, userId, daftarMataKuliah)
    : false;

  function handleLanjutSpin(jumlahKelompok, dikecualikan) {
    setModalKonfigurasiTerbuka(false);
    setKonfigurasiSpin({
      jumlahKelompok,
      dikecualikan,
      // Jalankan POST spin sekali di event handler agar React StrictMode tidak mengirim dua request bersamaan
      spinPromise: spinKelompok(matkulId, { jumlahKelompok, dikecualikan }),
    });
  }

  function handleSetelahSpin() {
    setKonfigurasiSpin(null);
    muatUlang();
  }

  // NFR-13, Architecture.md Bagian 9: konfirmasi via modal sebelum tindakan kunci/buka kunci
  async function handleKonfirmasiAksiKunci() {
    const config = KONFIGURASI_AKSI_KUNCI[konfirmasiAksi];
    if (!config) return;

    setErrorKunci('');
    setMengunci(true);
    try {
      await config.aksi(matkulId);
      setKonfirmasiAksi(null);
      muatUlang();
    } catch (err) {
      setKonfirmasiAksi(null);
      setErrorKunci(err.response?.data?.error?.message || config.pesanFallback);
    } finally {
      setMengunci(false);
    }
  }

  if (loadingMatkul) return <p className="text-neutral-500">Memuat daftar mata kuliah...</p>;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-lg bg-white p-4 shadow-card md:mb-6 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <label htmlFor="kelompok-matkul" className="text-sm font-medium text-neutral-700">
            Pilih Mata Kuliah:
          </label>
          <select
            id="kelompok-matkul"
            value={matkulId}
            onChange={(e) => {
              setMatkulDipilih(e.target.value);
              setErrorKunci('');
            }}
            className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
          >
            {daftarMataKuliah.map((mk) => (
              <option key={mk.id} value={mk.id}>
                {mk.nama}
              </option>
            ))}
          </select>
        </div>

        {bolehKelola && (
          <div className="flex flex-wrap gap-2">
            {!terkunci && (
              <button
                type="button"
                onClick={() => setModalKonfigurasiTerbuka(true)}
                className="flex min-h-[40px] items-center gap-1 rounded-md bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600"
              >
                <Shuffle size={16} /> {kelompok.length > 0 ? 'Acak Ulang' : 'Acak Kelompok'}
              </button>
            )}
            {!terkunci && kelompok.length > 0 && (
              <button
                type="button"
                onClick={() => setKonfirmasiAksi('kunci')}
                disabled={mengunci}
                className="flex min-h-[40px] items-center gap-1 rounded-md border border-accent-500 px-3 py-2 text-sm font-semibold text-accent-600 hover:bg-accent-50 disabled:opacity-50"
              >
                <Lock size={16} /> {mengunci ? 'Mengunci...' : 'Kunci Hasil'}
              </button>
            )}
            {terkunci && kelompok.length > 0 && (
              <button
                type="button"
                onClick={() => setKonfirmasiAksi('buka-kunci')}
                disabled={mengunci}
                className="flex min-h-[40px] items-center gap-1 rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-500 hover:bg-primary-100 disabled:opacity-50"
              >
                <Unlock size={16} /> {mengunci ? 'Membuka...' : 'Buka Kunci'}
              </button>
            )}
          </div>
        )}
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

      {errorKunci && <p className="mb-3 text-sm text-danger-500">{errorKunci}</p>}

      {!loading && !error && kelompok.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {kelompok.map((k) => (
            <KartuKelompok key={k.id} kelompok={k} terkunci={terkunci} />
          ))}
        </div>
      )}

      {bolehKelola && (
        <>
          <ModalKonfigurasiSpin
            open={modalKonfigurasiTerbuka}
            mahasiswaAktif={mahasiswaAktif}
            onClose={() => setModalKonfigurasiTerbuka(false)}
            onLanjutSpin={handleLanjutSpin}
          />
          <ModalSpinAnimasi
            open={Boolean(konfigurasiSpin)}
            matkulId={matkulId}
            mahasiswaAktif={mahasiswaAktif}
            jumlahKelompok={konfigurasiSpin?.jumlahKelompok}
            dikecualikan={konfigurasiSpin?.dikecualikan ?? []}
            spinPromise={konfigurasiSpin?.spinPromise}
            onClose={() => setKonfigurasiSpin(null)}
            onBerhasilSpin={handleSetelahSpin}
          />
          <ModalKonfirmasi
            open={Boolean(konfirmasiAksi)}
            judul={KONFIGURASI_AKSI_KUNCI[konfirmasiAksi]?.judul}
            pesan={KONFIGURASI_AKSI_KUNCI[konfirmasiAksi]?.pesan}
            catatan={KONFIGURASI_AKSI_KUNCI[konfirmasiAksi]?.catatan}
            labelKonfirmasi={KONFIGURASI_AKSI_KUNCI[konfirmasiAksi]?.labelKonfirmasi}
            memproses={mengunci}
            onBatal={() => setKonfirmasiAksi(null)}
            onKonfirmasi={handleKonfirmasiAksiKunci}
          />
        </>
      )}
    </div>
  );
}

export default KelompokPage;
