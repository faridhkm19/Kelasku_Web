import { Clock } from 'lucide-react';

// eslint-disable-next-line react/prop-types
function KartuJadwalHariIni({ jadwalHariIni }) {
  const jadwal = jadwalHariIni ?? [];

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
          <Clock size={16} />
        </span>
        <h2 className="text-base font-semibold text-neutral-900">Jadwal Hari Ini</h2>
      </div>

      {jadwal.length === 0 ? (
        <p className="text-sm text-neutral-500">Tidak ada jadwal kuliah hari ini.</p>
      ) : (
        <ul className="space-y-3">
          {jadwal.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-md bg-neutral-50 px-3 py-2.5 text-sm"
            >
              <div>
                <p className="font-medium text-neutral-900">{item.nama}</p>
                <p className="text-xs text-neutral-500">{item.ruang}</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-neutral-500">
                {item.jamMulai} - {item.jamSelesai}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default KartuJadwalHariIni;
