/* eslint-disable react/prop-types */
import { useState } from 'react';
import Modal from '../../../components/Modal';

function FormKonfigurasiSpin({ mahasiswaAktif, onClose, onLanjutSpin }) {
  const [jumlahKelompok, setJumlahKelompok] = useState('2');
  const [dikecualikan, setDikecualikan] = useState([]);
  const [error, setError] = useState('');

  function toggleKecualikan(id) {
    setDikecualikan((daftar) =>
      daftar.includes(id) ? daftar.filter((x) => x !== id) : [...daftar, id],
    );
  }

  function handleLanjut() {
    const tersedia = mahasiswaAktif.length - dikecualikan.length;
    const jumlah = Number(jumlahKelompok);
    // FR-29: jumlah kelompok minimal 2, maksimal sebanyak mahasiswa yang disertakan
    if (!jumlahKelompok || !Number.isInteger(jumlah) || jumlah < 2) {
      setError('Jumlah kelompok minimal 2.');
      return;
    }
    if (jumlah > tersedia) {
      setError(
        `Jumlah kelompok tidak boleh melebihi jumlah mahasiswa yang disertakan (${tersedia}).`,
      );
      return;
    }
    onLanjutSpin(jumlah, dikecualikan);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Jumlah Kelompok <span className="text-danger-500">*</span>
        </label>
        <input
          type="number"
          min={2}
          value={jumlahKelompok}
          onChange={(e) => {
            const nilai = e.target.value;
            setJumlahKelompok(nilai === '' ? '' : nilai.replace(/^0+(?=\d)/, ''));
          }}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Kecualikan Mahasiswa (opsional)
        </label>
        <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-md border border-neutral-200 p-2.5">
          {mahasiswaAktif.map((m) => (
            <label key={m.id} className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={dikecualikan.includes(m.id)}
                onChange={() => toggleKecualikan(m.id)}
              />
              <span>
                {m.nama} ({m.npm})
              </span>
            </label>
          ))}
        </div>
      </div>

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
          onClick={handleLanjut}
          className="min-h-[40px] rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
        >
          Lanjut, Acak Sekarang
        </button>
      </div>
    </div>
  );
}

function ModalKonfigurasiSpin({ open, mahasiswaAktif, onClose, onLanjutSpin }) {
  return (
    <Modal open={open} onClose={onClose} title="Acak Kelompok">
      {open && (
        <FormKonfigurasiSpin
          mahasiswaAktif={mahasiswaAktif}
          onClose={onClose}
          onLanjutSpin={onLanjutSpin}
        />
      )}
    </Modal>
  );
}

export default ModalKonfigurasiSpin;
