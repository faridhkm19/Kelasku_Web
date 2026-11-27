import api from '../../../lib/api';

export async function daftarMataKuliah() {
  const res = await api.get('/api/mata-kuliah');
  return res.data;
}

export async function tambahMataKuliah(data) {
  const res = await api.post('/api/mata-kuliah', data);
  return res.data;
}

export async function updateMataKuliah(id, data) {
  const res = await api.put(`/api/mata-kuliah/${id}`, data);
  return res.data;
}

export async function hapusMataKuliah(id) {
  const res = await api.delete(`/api/mata-kuliah/${id}`);
  return res.data;
}
