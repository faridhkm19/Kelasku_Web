function KartuSambutan() {
  const sekarang = new Date();
  const tanggalFormat = sekarang.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="rounded-lg bg-primary-50 p-4 shadow-card md:p-6">
      <p className="text-sm text-primary-700">{tanggalFormat}</p>
      <h2 className="mt-1 text-xl font-bold text-neutral-900 md:text-2xl">
        Selamat datang di kelas 3KA10!
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        Pantau jadwal harian, progres keuangan kas kelas, dan selesaikan tugas sebelum batas akhir.
      </p>
    </div>
  );
}

export default KartuSambutan;
