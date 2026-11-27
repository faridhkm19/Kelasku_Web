import api from '../../../lib/api';

export async function daftarMataKuliahRingkas() {
  const res = await api.get('/api/mata-kuliah');
  return res.data;
}
