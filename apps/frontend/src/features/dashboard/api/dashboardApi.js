import api from '../../../lib/api';

export async function ambilDashboard() {
  const response = await api.get('/api/dashboard');
  return response.data;
}

export async function ubahModaMataKuliah(matkulId, moda) {
  const response = await api.put(`/api/mata-kuliah/${matkulId}/moda`, { moda });
  return response.data;
}
