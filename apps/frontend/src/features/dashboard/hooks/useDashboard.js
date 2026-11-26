import { useEffect, useState, useCallback } from 'react';
import { ambilDashboard } from '../api/dashboardApi';

function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const muatUlang = useCallback(() => {
    setLoading(true);
    setError(null);
    ambilDashboard()
      .then(setData)
      .catch(() => setError('Gagal memuat data halaman utama, coba muat ulang.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let aktif = true;
    ambilDashboard()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        if (aktif) setError('Gagal memuat data halaman utama, coba muat ulang.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  return { data, loading, error, muatUlang };
}

export default useDashboard;
