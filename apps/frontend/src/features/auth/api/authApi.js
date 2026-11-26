import api from '../../../lib/api';

export async function login(npm, password) {
  const response = await api.post('/api/auth/login', { npm, password });
  return response.data;
}
