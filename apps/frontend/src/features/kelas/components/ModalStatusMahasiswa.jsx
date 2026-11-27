import { useState } from 'react';
import Modal from '../../../components/Modal';
import { updateStatusMahasiswa } from '../api/mahasiswaApi';

// eslint-disable-next-line react/prop-types
function KartuPilihanStatus({ label, keterangan, nilai, dipilih, onPilih }) {
  return (
    <button
      type="button"
      onClick={() => onPilih(nilai)}
      className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition ${
        dipilih
          ? 'border-primary-500 bg-primary-50'
          : 'border-neutral-200 bg-white hover:border-neutral-400'
      }`}
    >
      <span className="flex items-start gap-2.5">
        <span
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
            dipilih ? 'border-primary-500' : 'border-neutral-300'
          }`}
        >
          {dipilih && <span className="h-2 w-2 rounded-full bg-primary-500" />}
        </span>
        <span>
          <span className="block font-medium text-neutral-900">{label}</span>
          <span className="block text-xs text-neutral-500">{keterangan}</span>
        </span>
      </span>
    </button>
  );
}

// eslint-disable-next-line react/prop-types
function FormStatusMahasiswa({ mahasiswa, onClose, onBerhasilSimpan }) {
  // eslint-disable-next-line react/prop-types
  const [aktif, setAktif] = useState(mahasiswa.aktif);
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function simpan() {
    setMengirim(true);
    setError('');
    try {
      // eslint-disable-next-line react/prop-types
      await updateStatusMahasiswa(mahasiswa.id, aktif);
      onBerhasilSimpan();
    } catch {
      setError('Gagal mengubah status mahasiswa.');
    } finally {
      setMengirim(false);
    }
  }

  return (
    <div className="space-y-3">
      <KartuPilihanStatus
        label="Aktif"
        keterangan="Mengikuti perkuliahan"
        nilai={true}
        dipilih={aktif === true}
        onPilih={setAktif}
      />
      <KartuPilihanStatus
        label="Nonaktif"
        keterangan="Cuti / nonaktif semester"
        nilai={false}
        dipilih={aktif === false}
        onPilih={setAktif}
      />

      {aktif === false && (
        // FR-17, NFR-13, Architecture.md Bagian 9: tandai konsekuensi
        // menonaktifkan mahasiswa sebelum dikonfirmasi
        <p className="rounded-md bg-accent-50 p-2.5 text-xs text-accent-600">
          Mahasiswa nonaktif akan dikecualikan dari perhitungan kas dan
          pembagian kelompok berikutnya.
        </p>
      )}

      {error && <p className="text-sm text-danger-500">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={simpan}
          disabled={mengirim}
          className="min-h-[40px] rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-400"
        >
          {mengirim ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </div>
  );
}

// eslint-disable-next-line react/prop-types
function ModalStatusMahasiswa({ open, mahasiswa, onClose, onBerhasilSimpan }) {
  if (!mahasiswa) return null;

  return (
    // eslint-disable-next-line react/prop-types
    <Modal open={open} onClose={onClose} title={`Ubah Status, ${mahasiswa.nama}`}>
      {open && (
        <FormStatusMahasiswa
          // eslint-disable-next-line react/prop-types
          key={`${mahasiswa.id}-${mahasiswa.aktif}`}
          mahasiswa={mahasiswa}
          onClose={onClose}
          onBerhasilSimpan={onBerhasilSimpan}
        />
      )}
    </Modal>
  );
}

export default ModalStatusMahasiswa;
