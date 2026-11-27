import { useEffect, useState } from 'react';
import { daftarMataKuliahRingkas } from '../api/mataKuliahRingkasApi';

function useMataKuliahRingkas() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aktif = true;
    daftarMataKuliahRingkas()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        // Biarkan daftar kosong jika gagal memuat filter mata kuliah
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  return { data, loading };
}

export default useMataKuliahRingkas;
