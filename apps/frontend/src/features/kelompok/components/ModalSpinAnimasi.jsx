/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import Modal from '../../../components/Modal';
import RodaSpin from './RodaSpin';
import KartuKelompok from './KartuKelompok';
import { spinKelompok } from '../api/kelompokApi';

const DURASI_ANIMASI_MS = 2500;

function KontenSpinAnimasi({
  matkulId,
  mahasiswaAktif,
  jumlahKelompok,
  dikecualikan,
  spinPromise,
  onClose,
  onBerhasilSpin,
}) {
  const [fase, setFase] = useState('memutar');
  const [hasil, setHasil] = useState([]);
  const [error, setError] = useState('');

  const peserta = mahasiswaAktif.filter((m) => !dikecualikan.includes(m.id));

  useEffect(() => {
    let batal = false;
    let timerId;
    const mulai = Date.now();
    const permintaan =
      spinPromise ?? spinKelompok(matkulId, { jumlahKelompok, dikecualikan });

    permintaan
      .then((data) => {
        if (batal) return;
        // Hasil akhir sudah ditentukan server (Fisher Yates),
        // Design_System.md Bagian 7.7: roda hanya visualisasi, bukan
        // penentu hasil. Animasi tetap ditampilkan minimal
        // DURASI_ANIMASI_MS supaya tidak terasa dipotong.
        const sisaWaktu = Math.max(0, DURASI_ANIMASI_MS - (Date.now() - mulai));
        timerId = setTimeout(() => {
          if (!batal) {
            setHasil(data);
            setFase('hasil');
          }
        }, sisaWaktu);
      })
      .catch((err) => {
        if (batal) return;
        setError(err.response?.data?.error?.message || 'Gagal mengacak kelompok.');
        setFase('error');
      });

    return () => {
      batal = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [spinPromise, matkulId, jumlahKelompok, dikecualikan]);

  function handleTutup() {
    const berhasil = fase === 'hasil';
    onClose();
    if (berhasil) onBerhasilSpin();
  }

  return (
    <Modal open onClose={handleTutup} title="Mengacak Kelompok">
      {fase === 'memutar' && (
        <div className="text-center">
          <RodaSpin berputar peserta={peserta} />
          <p className="mt-2 text-sm text-neutral-500">Mengacak anggota kelompok...</p>
        </div>
      )}

      {fase === 'error' && (
        <div>
          <p className="text-sm text-danger-500">{error}</p>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleTutup}
              className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {fase === 'hasil' && (
        <div className="space-y-3">
          <p className="text-sm text-neutral-700">
            Hasil pengacakan baru, {hasil.length} kelompok terbentuk.
          </p>
          <div className="max-h-72 space-y-3 overflow-y-auto">
            {hasil.map((k) => (
              <KartuKelompok key={k.id} kelompok={k} terkunci={false} />
            ))}
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleTutup}
              className="min-h-[40px] rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ModalSpinAnimasi({
  open,
  matkulId,
  mahasiswaAktif = [],
  jumlahKelompok,
  dikecualikan = [],
  spinPromise,
  onClose,
  onBerhasilSpin,
}) {
  if (!open) return null;

  return (
    <KontenSpinAnimasi
      matkulId={matkulId}
      mahasiswaAktif={mahasiswaAktif}
      jumlahKelompok={jumlahKelompok}
      dikecualikan={dikecualikan}
      spinPromise={spinPromise}
      onClose={onClose}
      onBerhasilSpin={onBerhasilSpin}
    />
  );
}

export default ModalSpinAnimasi;
