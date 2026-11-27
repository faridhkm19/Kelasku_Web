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

// NFR-17: tampilkan tanggal dan waktu deadline dalam zona waktu Indonesia Barat
export function formatTenggatWib(deadline) {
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

// NFR-17: samakan kunci tanggal YYYY-MM-DD ke zona waktu Indonesia Barat
export function keTanggalWib(nilaiTanggal) {
  return new Date(nilaiTanggal).toLocaleDateString('en-CA', {
    timeZone: 'Asia/Jakarta',
  });
}

export function formatTanggalLengkap(kunciTanggal) {
  return new Date(`${kunciTanggal}T12:00:00+07:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
}
