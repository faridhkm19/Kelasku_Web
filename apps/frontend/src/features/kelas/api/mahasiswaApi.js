import api from '../../../lib/api';

export async function daftarMahasiswa() {
  const res = await api.get('/api/mahasiswa');
  return res.data;
}

export async function detailMahasiswa(id) {
  const res = await api.get(`/api/mahasiswa/${id}`);
  return res.data;
}

export async function tambahMahasiswa(data) {
  const res = await api.post('/api/mahasiswa', data);
  return res.data;
}

export async function updateMahasiswa(id, data) {
  const res = await api.put(`/api/mahasiswa/${id}`, data);
  return res.data;
}

export async function updateStatusMahasiswa(id, aktif) {
  const res = await api.put(`/api/mahasiswa/${id}/status`, { aktif });
  return res.data;
}
