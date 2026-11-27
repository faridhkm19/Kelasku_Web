import { useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { formatTenggatWib, hitungLabelHari } from '../../../utils/format';
import {
  KUNCI_NOTIF_DILIHAT,
  KUNCI_TUGAS_SELESAI,
  bacaLarikLocalStorage,
  saringNotifikasi,
} from '../../../utils/notifikasi';

// eslint-disable-next-line react/prop-types
function PanelNotifikasi({ notifikasi, open, onClose }) {
  const { notifikasiAktif, tugasBaru } = saringNotifikasi(notifikasi);

  // System_Design.md Bagian 5.5: penanda notifikasi sudah dilihat disimpan di local storage
  useEffect(() => {
    if (!open) return;
    try {
      const tugasSelesai = bacaLarikLocalStorage(KUNCI_TUGAS_SELESAI);
      const dilihatSebelumnya = bacaLarikLocalStorage(KUNCI_NOTIF_DILIHAT);
      const idAktif = (notifikasi ?? [])
        .filter((t) => !tugasSelesai.includes(t.id))
        .map((t) => t.id);
      const gabungan = Array.from(new Set([...dilihatSebelumnya, ...idAktif]));
      localStorage.setItem(KUNCI_NOTIF_DILIHAT, JSON.stringify(gabungan));
    } catch {
      // local storage tidak tersedia, abaikan, panel tetap tampil
    }
  }, [open, notifikasi]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex h-full w-full max-w-sm flex-col bg-white shadow-modal">
        <div className="flex items-start justify-between border-b border-neutral-200 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-100 text-primary-700">
              <Bell size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-neutral-900">Notifikasi</h2>
                {tugasBaru.length > 0 && (
                  <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-700">
                    {tugasBaru.length} Baru
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-500">Update akademik &amp; kelas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel notifikasi"
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Deadline Terdekat
          </p>
          {notifikasiAktif.length === 0 ? (
            <p className="mb-4 text-sm text-neutral-500">
              Tidak ada deadline dalam tiga hari ke depan.
            </p>
          ) : (
            <ul className="mb-5 space-y-2">
              {notifikasiAktif.map((t) => {
                const label = hitungLabelHari(t.deadline);
                const solid = label === 'H-1' || label === 'Hari ini';
                return (
                  <li
                    key={t.id}
                    className="flex items-start justify-between gap-3 rounded-md border border-neutral-200 p-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-neutral-900">{t.judul}</p>
                      <p className="text-xs text-neutral-500">{t.matkul?.nama}</p>
                      <p
                        className={`mt-1 text-xs ${
                          solid ? 'font-medium text-primary-500' : 'text-neutral-500'
                        }`}
                      >
                        {formatTenggatWib(t.deadline)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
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

          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Tugas Baru
          </p>
          {tugasBaru.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Tidak ada tugas baru sejak terakhir dibuka.
            </p>
          ) : (
            <ul className="space-y-2">
              {tugasBaru.map((t) => (
                <li
                  key={t.id}
                  className="rounded-md border border-neutral-200 p-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-neutral-900">{t.judul}</p>
                    <p className="text-xs text-neutral-500">{t.matkul?.nama}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatTenggatWib(t.deadline)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end border-t border-neutral-200 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-primary-50 px-4 py-2 text-sm font-medium text-primary-600 transition hover:bg-primary-100"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

export default PanelNotifikasi;
