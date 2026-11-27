import api from '../../../lib/api';

export async function daftarMateri(params) {
  const res = await api.get('/api/materi', { params });
  return res.data;
}
