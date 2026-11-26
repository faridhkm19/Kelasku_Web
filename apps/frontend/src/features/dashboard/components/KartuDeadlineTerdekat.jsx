import { Link } from 'react-router-dom';
import { Calendar, ClipboardList } from 'lucide-react';
import { hitungLabelHari } from '../../../utils/format';

// eslint-disable-next-line react/prop-types
function KartuDeadlineTerdekat({ notifikasi }) {
  const daftar = [...(notifikasi ?? [])].sort(
    (a, b) => new Date(a.deadline) - new Date(b.deadline),
  );

  function formatTenggatWib(deadline) {
    const tanggal = new Date(deadline).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    });
    const jam = new Date(deadline).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
    });
    return `${tanggal}, ${jam} WIB`;
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
          <ClipboardList size={16} />
        </span>
        <h2 className="text-base font-semibold text-neutral-900">Deadline Terdekat</h2>
      </div>

      {daftar.length === 0 ? (
        <p className="text-sm text-neutral-500">Tidak ada deadline dalam tiga hari ke depan.</p>
      ) : (
        <ul className="space-y-3">
          {daftar.map((tugas) => {
            const label = hitungLabelHari(tugas.deadline);
            const solid = label === 'H-1' || label === 'Hari ini';
            return (
              <li
                key={tugas.id}
                className="flex items-start justify-between gap-3 rounded-md bg-neutral-50 p-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-neutral-900">{tugas.judul}</p>
                  <p className="text-xs text-neutral-500">{tugas.matkul?.nama}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                    <Calendar size={12} />
                    <span>{formatTenggatWib(tugas.deadline)}</span>
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    solid ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        to="/tugas-materi"
        className="mt-4 flex min-h-[40px] w-full items-center justify-center rounded-md bg-primary-50 text-sm font-medium text-primary-500 transition hover:bg-primary-100"
      >
        Buka Tugas & Materi →
      </Link>
    </div>
  );
}

export default KartuDeadlineTerdekat;
