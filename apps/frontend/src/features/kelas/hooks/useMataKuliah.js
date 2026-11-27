import { useCallback, useEffect, useState } from 'react';
import { daftarMataKuliah } from '../api/mataKuliahApi';

function useMataKuliah() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const muatUlang = useCallback(() => {
    setLoading(true);
    setError(null);
    daftarMataKuliah()
      .then(setData)
      .catch(() => setError('Gagal memuat daftar mata kuliah.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let aktif = true;
    daftarMataKuliah()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        if (aktif) setError('Gagal memuat daftar mata kuliah.');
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

export default useMataKuliah;
