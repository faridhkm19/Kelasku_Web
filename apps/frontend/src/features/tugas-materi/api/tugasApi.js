import api from '../../../lib/api';

export async function daftarTugas(params) {
  const res = await api.get('/api/tugas', { params });
  return res.data;
}

export async function tambahTugas(data) {
  const res = await api.post('/api/tugas', data);
  return res.data;
}

export async function updateTugas(id, data) {
  const res = await api.put(`/api/tugas/${id}`, data);
  return res.data;
}

export async function hapusTugas(id) {
  const res = await api.delete(`/api/tugas/${id}`);
  return res.data;
}
