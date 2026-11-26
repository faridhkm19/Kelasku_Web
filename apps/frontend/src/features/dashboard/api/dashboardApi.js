import api from '../../../lib/api';

export async function ambilDashboard() {
  const response = await api.get('/api/dashboard');
  return response.data;
}
