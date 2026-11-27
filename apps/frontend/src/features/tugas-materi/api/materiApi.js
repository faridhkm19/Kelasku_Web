import api from '../../../lib/api';

export async function daftarMateri(params) {
  const res = await api.get('/api/materi', { params });
  return res.data;
}

export async function tambahMateri(data) {
  const res = await api.post('/api/materi', data);
  return res.data;
}

export async function updateMateri(id, data) {
  const res = await api.put(`/api/materi/${id}`, data);
  return res.data;
}

export async function hapusMateri(id) {
  const res = await api.delete(`/api/materi/${id}`);
  return res.data;
}
