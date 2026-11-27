import api from '../../../lib/api';

export async function daftarTugas(params) {
  const res = await api.get('/api/tugas', { params });
  return res.data;
}
