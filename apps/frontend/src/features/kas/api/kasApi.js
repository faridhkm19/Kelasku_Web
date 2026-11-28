import api from '../../../lib/api';

export async function ambilKasBulan(bulan) {
  const res = await api.get(`/api/kas/${bulan}`);
  return res.data;
}

export async function catatPembayaran(bulan, mahasiswaId) {
  const res = await api.post(`/api/kas/${bulan}/bayar`, { mahasiswaId });
  return res.data;
}

export async function batalkanPembayaran(pembayaranId) {
  const res = await api.put(`/api/kas/pembayaran/${pembayaranId}/batal`);
  return res.data;
}

export async function tambahTransaksi(bulan, data) {
  const res = await api.post(`/api/kas/${bulan}/transaksi`, data);
  return res.data;
}

export async function batalkanTransaksi(transaksiId, alasan) {
  const res = await api.put(`/api/kas/transaksi/${transaksiId}/batal`, { alasan });
  return res.data;
}
