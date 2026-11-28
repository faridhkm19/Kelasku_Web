import { useEffect, useState } from 'react';
import { daftarMahasiswaAktif } from '../api/mahasiswaRingkasApi';

function useMahasiswaAktif() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aktif = true;
    daftarMahasiswaAktif()
      .then((hasil) => {
        if (aktif) setData(hasil);
      })
      .catch(() => {
        // Biarkan daftar kosong jika gagal memuat mahasiswa aktif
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

export default useMahasiswaAktif;
