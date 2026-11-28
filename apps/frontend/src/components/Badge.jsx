const VARIAN = {
  aktif: 'bg-success-50 text-success-700',
  nonaktif: 'bg-neutral-100 text-neutral-500',
  tugas: 'bg-accent-100 text-accent-600',
  ujian: 'bg-accent-100 text-accent-600',
  materi: 'bg-primary-100 text-primary-700',
  terkunci: 'bg-accent-50 text-accent-600',
  pemasukan: 'bg-success-50 text-success-700',
  pengeluaran: 'bg-accent-100 text-accent-600',
};

// Ujian memakai warna yang sama dengan Tugas, Design_System.md tidak
// mendaftarkan pasangan warna terpisah untuknya.

// eslint-disable-next-line react/prop-types
function Badge({ variant, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        VARIAN[variant] ?? VARIAN.nonaktif
      }`}
    >
      {children}
    </span>
  );
}

export default Badge;
