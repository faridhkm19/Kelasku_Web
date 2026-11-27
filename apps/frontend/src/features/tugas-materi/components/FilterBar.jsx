const JENIS_OPTIONS = [
  { id: 'semua', label: 'Semua' },
  { id: 'tugas', label: 'Tugas' },
  { id: 'ujian', label: 'Ujian' },
  { id: 'materi', label: 'Materi' },
];

// eslint-disable-next-line react/prop-types
function FilterBar({ daftarMataKuliah, matkulId, onGantiMatkul, jenis, onGantiJenis }) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-lg bg-white p-4 shadow-card md:mb-6 md:flex-row md:items-center md:justify-between md:p-6">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor="filter-matkul" className="text-sm font-medium text-neutral-700">
          Pilih Mata Kuliah:
        </label>
        <select
          id="filter-matkul"
          value={matkulId}
          onChange={(e) => onGantiMatkul(e.target.value)}
          className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-primary-500 focus:outline-none"
        >
          <option value="semua">Semua Mata Kuliah</option>
          {/* eslint-disable-next-line react/prop-types */}
          {daftarMataKuliah.map((mk) => (
            <option key={mk.id} value={mk.id}>
              {mk.nama}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {JENIS_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onGantiJenis(opt.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              jenis === opt.id
                ? 'bg-primary-500 text-white'
                : 'text-neutral-500 hover:text-primary-500'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterBar;
