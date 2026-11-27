/* eslint-disable react/prop-types */
import { Lock, Users } from 'lucide-react';
import Badge from '../../../components/Badge';

function KartuKelompok({ kelompok, terkunci }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {kelompok.nomor != null && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-500">
              {kelompok.nomor}
            </span>
          )}
          <h3 className="text-sm font-semibold text-neutral-900">{kelompok.nama}</h3>
        </div>
        {terkunci && (
          <Badge variant="terkunci">
            <span className="flex items-center gap-1">
              <Lock size={12} /> Terkunci
            </span>
          </Badge>
        )}
      </div>
      <ul className="space-y-1.5">
        {kelompok.anggota.map((a) => (
          <li key={a.mahasiswa.id} className="flex items-center gap-2 text-sm text-neutral-700">
            <Users size={14} className="shrink-0 text-neutral-400" />
            <span>{a.mahasiswa.nama}</span>
            <span className="text-xs text-neutral-400">({a.mahasiswa.npm})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default KartuKelompok;
