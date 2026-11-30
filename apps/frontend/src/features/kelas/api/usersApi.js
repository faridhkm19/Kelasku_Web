import api from '../../../lib/api';

export async function daftarUsers() {
  const res = await api.get('/api/users');
  return res.data;
}

export async function resetPasswordUser(id, passwordBaru) {
  const res = await api.put(`/api/users/${id}/reset-password`, { passwordBaru });
  return res.data;
}
