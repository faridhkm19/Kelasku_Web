export function formatRupiah(nominal) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal ?? 0);
}

export function hitungLabelHari(deadline) {
  const sekarang = new Date();
  const tenggat = new Date(deadline);
  const selisihMs = tenggat.setHours(0, 0, 0, 0) - sekarang.setHours(0, 0, 0, 0);
  const selisihHari = Math.round(selisihMs / (1000 * 60 * 60 * 24));

  if (selisihHari <= 0) return 'Hari ini';
  if (selisihHari === 1) return 'H-1';
  return `H-${selisihHari}`;
}
