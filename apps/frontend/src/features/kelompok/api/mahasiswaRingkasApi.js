import api from '../../../lib/api';

export async function daftarMahasiswaAktif() {
  const res = await api.get('/api/mahasiswa');
  return res.data.filter((m) => m.aktif);
}
