const VARIAN = {
  aktif: 'bg-success-50 text-success-700',
  nonaktif: 'bg-neutral-100 text-neutral-500',
};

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

// Catatan, varian lain (Tugas, Materi, Pemasukan, Pengeluaran, Terkunci,
// H-1, H-3) akan ditambahkan ke VARIAN ini saat modul yang membutuhkannya
// dibangun, sesuai pasangan warna di Design_System.md Bagian 6.2, bukan
// ditambahkan sekaligus sekarang tanpa kebutuhan nyata.
