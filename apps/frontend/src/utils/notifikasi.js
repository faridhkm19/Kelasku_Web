export const KUNCI_TUGAS_SELESAI = 'kelasku_tugas_selesai';
export const KUNCI_NOTIF_DILIHAT = 'kelasku_notif_dilihat';

export function bacaLarikLocalStorage(kunci) {
  try {
    const nilai = localStorage.getItem(kunci);
    return nilai ? JSON.parse(nilai) : [];
  } catch {
    return [];
  }
}

// FR-13, FR-14, dan System_Design.md Bagian 9: saring tugas yang belum ditandai selesai
// serta kelompokkan tugas yang belum pernah dilihat pengguna
export function saringNotifikasi(notifikasi) {
  const tugasSelesai = bacaLarikLocalStorage(KUNCI_TUGAS_SELESAI);
  const notifDilihatSebelumnya = bacaLarikLocalStorage(KUNCI_NOTIF_DILIHAT);

  const notifikasiAktif = (notifikasi ?? []).filter((t) => !tugasSelesai.includes(t.id));
  const tugasBaru = notifikasiAktif.filter((t) => !notifDilihatSebelumnya.includes(t.id));

  return { notifikasiAktif, tugasBaru, notifDilihatSebelumnya };
}
