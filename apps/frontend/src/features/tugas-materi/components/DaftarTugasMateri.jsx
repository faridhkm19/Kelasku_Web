import { useState } from 'react';
import { Link as LinkIcon, ClipboardList, BookOpen, Check, X } from 'lucide-react';
import Badge from '../../../components/Badge';
import { formatTanggalLengkap, formatTenggatWib, keTanggalWib } from '../../../utils/format';

const KUNCI_TUGAS_SELESAI = 'kelasku_tugas_selesai';

function bacaTugasSelesai() {
  try {
    const nilai = localStorage.getItem(KUNCI_TUGAS_SELESAI);
    return nilai ? JSON.parse(nilai) : [];
  } catch {
    return [];
  }
}

function simpanTugasSelesai(daftarId) {
  try {
    localStorage.setItem(KUNCI_TUGAS_SELESAI, JSON.stringify(daftarId));
  } catch {
    // local storage tidak tersedia, abaikan, tombol tetap berfungsi untuk sesi ini
  }
}

// FR-22: PJ hanya boleh mengelola mata kuliah miliknya; Ketua Kelas boleh semua
export function bolehKelolaMatkul(matkulId, roles, userId, daftarMataKuliah) {
  if (roles.includes('KETUA_KELAS')) return true;
  if (!roles.includes('PJ')) return false;
  const mk = daftarMataKuliah.find((m) => m.id === matkulId);
  return mk?.pjId === userId;
}

function DaftarTugasMateri({
  // eslint-disable-next-line react/prop-types
  tugas,
  // eslint-disable-next-line react/prop-types
  materi,
  // eslint-disable-next-line react/prop-types
  tanggalDipilih,
  // eslint-disable-next-line react/prop-types
  onResetTanggal,
  // eslint-disable-next-line react/prop-types
  roles = [],
  // eslint-disable-next-line react/prop-types
  userId = null,
  // eslint-disable-next-line react/prop-types
  daftarMataKuliah = [],
  // eslint-disable-next-line react/prop-types
  onEditTugas,
  // eslint-disable-next-line react/prop-types
  onEditMateri,
  // eslint-disable-next-line react/prop-types
  onHapusTugas,
  // eslint-disable-next-line react/prop-types
  onHapusMateri,
}) {
  const [tugasSelesai, setTugasSelesai] = useState(bacaTugasSelesai);

  // FR-27: tandai tugas selesai disimpan secara lokal pada peramban perangkat
  function toggleSelesai(id) {
    setTugasSelesai((daftar) => {
      const baru = daftar.includes(id) ? daftar.filter((x) => x !== id) : [...daftar, id];
      simpanTugasSelesai(baru);
      return baru;
    });
  }

  const gabungan = [
    ...(tugas ?? []).map((t) => ({ ...t, tipe: 'tugas', tanggalUrut: t.deadline })),
    ...(materi ?? []).map((m) => ({ ...m, tipe: 'materi', tanggalUrut: m.tanggal })),
  ]
    .filter((item) => !tanggalDipilih || keTanggalWib(item.tanggalUrut) === tanggalDipilih)
    .sort((a, b) => new Date(a.tanggalUrut) - new Date(b.tanggalUrut));

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
            <ClipboardList size={16} />
          </span>
          <h2 className="text-base font-semibold text-neutral-900 md:text-lg">
            Daftar Tugas &amp; Materi
          </h2>
        </div>

        {tanggalDipilih && (
          <button
            type="button"
            onClick={onResetTanggal}
            className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 transition hover:bg-primary-100"
          >
            <span>{formatTanggalLengkap(tanggalDipilih)}</span>
            <X size={13} />
          </button>
        )}
      </div>

      {gabungan.length === 0 ? (
        <p className="text-sm text-neutral-500">
          Tidak ada tugas atau materi yang cocok dengan filter ini.
        </p>
      ) : (
        <div className="space-y-3">
          {gabungan.map((item) => {
            const selesai = item.tipe === 'tugas' && tugasSelesai.includes(item.id);
            const tautan = item.tipe === 'tugas' ? item.tautanLampiran : item.link;
            const bolehKelolaItem = bolehKelolaMatkul(
              item.matkulId,
              roles,
              userId,
              daftarMataKuliah,
            );

            return (
              <div
                key={`${item.tipe}-${item.id}`}
                className={`rounded-md border border-neutral-200 bg-neutral-50/50 p-3.5 transition ${
                  selesai ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-100 text-primary-700">
                    {item.tipe === 'tugas' ? <ClipboardList size={16} /> : <BookOpen size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          item.tipe === 'tugas'
                            ? item.kategori === 'UJIAN'
                              ? 'ujian'
                              : 'tugas'
                            : 'materi'
                        }
                      >
                        {item.tipe === 'tugas'
                          ? item.kategori === 'UJIAN'
                            ? 'Ujian'
                            : 'Tugas'
                          : 'Materi'}
                      </Badge>
                      <span
                        className={`text-sm font-semibold text-neutral-900 ${
                          selesai ? 'line-through' : ''
                        }`}
                      >
                        {item.judul}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">
                      {item.matkul?.nama}
                      {' · '}
                      {item.tipe === 'tugas'
                        ? formatTenggatWib(item.deadline)
                        : new Date(item.tanggal).toLocaleDateString('id-ID', {
                            dateStyle: 'medium',
                            timeZone: 'Asia/Jakarta',
                          })}
                      {item.tipe === 'materi' && ` · Pertemuan ${item.pertemuanKe}`}
                    </p>
                    {item.deskripsi && (
                      <p className="mt-1 text-sm text-neutral-700">{item.deskripsi}</p>
                    )}
                    {tautan && (
                      <a
                        href={tautan}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary-500 hover:underline"
                      >
                        <LinkIcon size={13} /> Buka tautan
                      </a>
                    )}
                  </div>
                </div>

                {(item.tipe === 'tugas' || bolehKelolaItem) && (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-neutral-200/70 pt-2.5">
                    {item.tipe === 'tugas' && (
                      <button
                        type="button"
                        onClick={() => toggleSelesai(item.id)}
                        className={`flex shrink-0 items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                          selesai
                            ? 'border-success-700 bg-success-50 text-success-700'
                            : 'border-neutral-200 bg-white text-neutral-500 hover:border-primary-500 hover:text-primary-500'
                        }`}
                      >
                        <Check size={14} /> {selesai ? 'Selesai' : 'Tandai Selesai'}
                      </button>
                    )}

                    {bolehKelolaItem && (
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            item.tipe === 'tugas' ? onEditTugas(item) : onEditMateri(item)
                          }
                          className="rounded-md border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-500 hover:bg-primary-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            item.tipe === 'tugas' ? onHapusTugas(item) : onHapusMateri(item)
                          }
                          className="rounded-md px-3 py-1 text-xs font-medium text-danger-500 hover:bg-danger-50"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DaftarTugasMateri;
