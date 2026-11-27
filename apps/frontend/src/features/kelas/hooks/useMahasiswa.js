import { useCallback, useEffect, useState } from 'react';
import { daftarMahasiswa } from '../api/mahasiswaApi';

function useMahasiswa() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const muatUlang = useCallback(() => {
    setLoading(true);
    setError(null);
    daftarMahasiswa()
      .then(setData)
      .catch(() => setError('Gagal memuat daftar mahasiswa.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let aktif = true;
    daftarMahasiswa()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        if (aktif) setError('Gagal memuat daftar mahasiswa.');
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

export default useMahasiswa;
