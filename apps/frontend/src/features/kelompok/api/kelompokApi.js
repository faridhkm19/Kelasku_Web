import api from '../../../lib/api';

export async function daftarKelompok(matkulId) {
  const res = await api.get('/api/kelompok', { params: { matkul: matkulId } });
  return res.data;
}

export async function spinKelompok(matkulId, data) {
  const res = await api.post(`/api/kelompok/${matkulId}/spin`, data);
  return res.data;
}

export async function kunciKelompok(matkulId) {
  const res = await api.post(`/api/kelompok/${matkulId}/kunci`);
  return res.data;
}

export async function bukaKunciKelompok(matkulId) {
  const res = await api.post(`/api/kelompok/${matkulId}/buka-kunci`);
  return res.data;
}
