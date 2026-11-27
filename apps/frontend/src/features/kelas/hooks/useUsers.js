import { useEffect, useState } from 'react';
import { daftarUsers } from '../api/usersApi';

function useUsers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let aktif = true;
    daftarUsers()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        if (aktif) setError('Gagal memuat daftar pengurus.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  return { data, loading, error };
}

export default useUsers;
