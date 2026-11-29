import axios from 'axios';
import { setSedangBangun } from './statusServer';
import { tampilkanToast } from './toastBus';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Architecture.md Bagian 6.5, ambang waktu sebelum permintaan dianggap
// kena cold start fungsi Vercel, bukan sekadar jaringan lambat biasa
const AMBANG_COLD_START_MS = 3000;
let jumlahPermintaanLambat = 0;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kelasku_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.metadata = {
    sudahLambat: false,
    timer: setTimeout(() => {
      config.metadata.sudahLambat = true;
      jumlahPermintaanLambat += 1;
      setSedangBangun(true);
    }, AMBANG_COLD_START_MS),
  };

  return config;
});

function selesaikanTimerLambat(config) {
  if (!config?.metadata) return;
  clearTimeout(config.metadata.timer);
  if (config.metadata.sudahLambat) {
    jumlahPermintaanLambat = Math.max(0, jumlahPermintaanLambat - 1);
    if (jumlahPermintaanLambat === 0) {
      setSedangBangun(false);
    }
  }
}

api.interceptors.response.use(
  (response) => {
    selesaikanTimerLambat(response.config);
    return response;
  },
  (error) => {
    selesaikanTimerLambat(error.config);

    const adalahPermintaanLogin = error.config?.url?.includes('/api/auth/login');

    if (!error.response) {
      // Architecture.md Bagian 9, tidak ada antrean luring, kegagalan
      // jaringan cukup ditampilkan sebagai permintaan gagal
      tampilkanToast('Tidak dapat terhubung ke server, periksa koneksi internet Anda lalu coba lagi.');
    } else if (error.response.status === 401 && !adalahPermintaanLogin) {
      // Sesi berakhir atau token tidak valid lagi, bukan kata sandi
      // salah saat login (dikecualikan lewat adalahPermintaanLogin)
      localStorage.removeItem('kelasku_token');
      localStorage.removeItem('kelasku_roles');
      tampilkanToast('Sesi Anda telah berakhir, silakan masuk kembali.');
      window.location.href = '/login';
    } else if (error.response.status === 403) {
      tampilkanToast('Anda tidak memiliki akses untuk melakukan aksi ini.');
    } else if (error.response.status === 500) {
      tampilkanToast('Terjadi kesalahan pada server, coba beberapa saat lagi.');
    }
    // Kode 400, 404, 409, dan 423 SENGAJA tidak memicu toast di sini,
    // sudah ditampilkan inline per form di masing masing komponen sejak
    // Fase 5, lihat Panduan_Fase6_Integrasi_dan_Penanganan_Error.md
    // Bagian 3 poin 4 untuk alasannya

    return Promise.reject(error);
  },
);

export default api;
