/* eslint-disable react/prop-types */
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Check, Clock, Pencil } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import Modal from '../../../components/Modal';
import { tampilkanToast } from '../../../lib/toastBus';
import { ubahModaMataKuliah } from '../api/dashboardApi';

const LABEL_MODA = {
  LURING: 'Luring',
  DARING: 'Daring',
};

const PILIHAN_MODA = [
  { nilai: 'LURING', label: 'Luring' },
  { nilai: 'DARING', label: 'Daring' },
];

function buatModaAwal(daftar) {
  return Object.fromEntries(daftar.map((item) => [item.id, item.moda ?? 'LURING']));
}

function FormUbahModa({ daftarEdit, onClose, onBerhasilSimpan }) {
  const [pilihanModa, setPilihanModa] = useState(() => buatModaAwal(daftarEdit));
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  function ubahPilihan(matkulId, nilai) {
    setPilihanModa((prev) => ({ ...prev, [matkulId]: nilai }));
    if (error) setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const daftarBerubah = daftarEdit.filter(
      (item) => pilihanModa[item.id] !== (item.moda ?? 'LURING'),
    );

    if (daftarBerubah.length === 0) {
      onClose();
      return;
    }

    setError('');
    setMengirim(true);
    try {
      await Promise.all(
        daftarBerubah.map((item) => ubahModaMataKuliah(item.id, pilihanModa[item.id])),
      );
      onBerhasilSimpan();
    } catch (err) {
      const status = err.response?.status;
      const pesan =
        err.response?.data?.error?.message || 'Gagal menyimpan perubahan moda perkuliahan.';
      setError(pesan);
      // api.js sudah memicu toast untuk error jaringan, 401, 403, dan 500
      if (err.response && ![401, 403, 500].includes(status)) {
        tampilkanToast(pesan);
      }
    } finally {
      setMengirim(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      <div className="space-y-3">
        {daftarEdit.map((item) => {
          const nilaiAktif = pilihanModa[item.id] ?? 'LURING';
          return (
            <div key={item.id} className="rounded-lg border border-neutral-200 p-3">
              <p className="mb-2 text-sm font-medium text-neutral-900">{item.nama}</p>
              <div className="grid grid-cols-2 gap-2">
                {PILIHAN_MODA.map(({ nilai, label }) => {
                  const dipilih = nilaiAktif === nilai;
                  return (
                    <button
                      key={nilai}
                      type="button"
                      onClick={() => ubahPilihan(item.id, nilai)}
                      aria-pressed={dipilih}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                        dipilih
                          ? 'border-primary-500 bg-primary-50 font-medium text-primary-700'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          dipilih ? 'border-primary-500' : 'border-neutral-300'
                        }`}
                      >
                        {dipilih && <span className="h-2 w-2 rounded-full bg-primary-500" />}
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {error && <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={mengirim}
          className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={mengirim}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-400"
        >
          <Check size={16} />
          <span>{mengirim ? 'Menyimpan...' : 'Simpan'}</span>
        </button>
      </div>
    </form>
  );
}

function KartuJadwalHariIni({ jadwalHariIni }) {
  const jadwal = jadwalHariIni ?? [];
  const { isLoggedIn, roles, userId } = useAuth();
  const outletContext = useOutletContext();
  const muatUlangDashboard = outletContext?.muatUlangDashboard;
  const [modalTerbuka, setModalTerbuka] = useState(false);

  // FR-9: pemeriksaan di frontend hanya untuk tampilan, penegakan akses tetap di backend
  const adalahKetuaKelas = isLoggedIn && roles.includes('KETUA_KELAS');
  const adalahPj = isLoggedIn && roles.includes('PJ');
  const jadwalBisaDiedit = jadwal.filter((item) => {
    if (adalahKetuaKelas) return true;
    if (adalahPj && userId != null) return Number(item.pjId) === Number(userId);
    return false;
  });
  const bolehEdit = jadwalBisaDiedit.length > 0;

  function setelahBerhasilSimpan() {
    setModalTerbuka(false);
    muatUlangDashboard?.();
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
            <Clock size={16} />
          </span>
          <h2 className="text-base font-semibold text-neutral-900">Jadwal Hari Ini</h2>
        </div>

        {bolehEdit && (
          <button
            type="button"
            onClick={() => setModalTerbuka(true)}
            aria-label="Ubah Moda Perkuliahan Hari Ini"
            title="Ubah Moda Perkuliahan Hari Ini"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-primary-200 bg-primary-50 text-primary-500 transition hover:bg-primary-100"
          >
            <Pencil size={16} />
          </button>
        )}
      </div>

      {jadwal.length === 0 ? (
        <p className="text-sm text-neutral-500">Tidak ada jadwal kuliah hari ini.</p>
      ) : (
        <ul className="space-y-3">
          {jadwal.map((item) => {
            const labelModa = LABEL_MODA[item.moda] ?? 'Luring';
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-md bg-primary-50 px-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-neutral-900">{item.nama}</p>
                  <p className="text-xs text-primary-500">
                    <span>{item.ruang}</span>
                    <span className="ml-1.5">({labelModa})</span>
                  </p>
                </div>
                <span className="shrink-0 text-xs font-medium text-primary-500">
                  {item.jamMulai} - {item.jamSelesai}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {bolehEdit && (
        <Modal
          open={modalTerbuka}
          onClose={() => setModalTerbuka(false)}
          title="Ubah Moda Perkuliahan Hari Ini"
        >
          {modalTerbuka && (
            <FormUbahModa
              key={jadwalBisaDiedit.map((item) => `${item.id}-${item.moda}`).join(',')}
              daftarEdit={jadwalBisaDiedit}
              onClose={() => setModalTerbuka(false)}
              onBerhasilSimpan={setelahBerhasilSimpan}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

export default KartuJadwalHariIni;
