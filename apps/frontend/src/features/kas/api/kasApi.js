import api from '../../../lib/api';

export async function ambilKasBulan(bulan) {
  const res = await api.get(`/api/kas/${bulan}`);
  return res.data;
}
