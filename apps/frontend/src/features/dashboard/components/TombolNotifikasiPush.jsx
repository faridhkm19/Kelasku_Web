import { useState } from 'react';
import { BellPlus, BellRing } from 'lucide-react';
import {
  dukunganPushTersedia,
  aktifkanNotifikasiPush,
} from '../../../utils/pushNotifikasi';

function bacaStatusAwal() {
  if (!dukunganPushTersedia()) return 'tidak-didukung';
  return Notification.permission === 'granted' ? 'aktif' : 'belum-aktif';
}

function TombolNotifikasiPush() {
  const [status, setStatus] = useState(bacaStatusAwal);
  const [memproses, setMemproses] = useState(false);

  if (status === 'tidak-didukung' || status === 'aktif') {
    // Kalau sudah aktif, tombol disembunyikan, tidak perlu ditekan ulang.
    // Kalau browser tidak mendukung sama sekali, tombol tidak ditampilkan.
    return status === 'aktif' ? (
      <span
        title="Notifikasi push aktif di perangkat ini"
        className="flex h-9 w-9 items-center justify-center rounded-md text-success-700"
      >
        <BellRing size={18} />
      </span>
    ) : null;
  }

  async function tangani() {
    setMemproses(true);
    try {
      await aktifkanNotifikasiPush();
      setStatus('aktif');
    } catch {
      setStatus('ditolak');
    } finally {
      setMemproses(false);
    }
  }

  if (status === 'ditolak') {
    return (
      <span
        title="Notifikasi ditolak, aktifkan lewat pengaturan situs di peramban Anda"
        className="flex h-9 w-9 items-center justify-center rounded-md text-neutral-400"
      >
        <BellPlus size={18} />
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={tangani}
      disabled={memproses}
      title="Aktifkan notifikasi push"
      className="flex h-9 w-9 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50 disabled:opacity-50"
    >
      <BellPlus size={18} />
    </button>
  );
}

export default TombolNotifikasiPush;
