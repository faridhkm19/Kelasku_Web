import api from '../../../lib/api';

export async function daftarKelompok(matkulId) {
  const res = await api.get('/api/kelompok', { params: { matkul: matkulId } });
  return res.data;
}
