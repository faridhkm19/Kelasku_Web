import api from '../../../lib/api';

export async function daftarUsers() {
  const res = await api.get('/api/users');
  return res.data;
}
