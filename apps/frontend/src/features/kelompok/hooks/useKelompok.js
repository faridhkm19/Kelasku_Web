import { useCallback, useEffect, useState } from 'react';
import { daftarKelompok } from '../api/kelompokApi';

function useKelompok(matkulId) {
  const kunciMatkul = matkulId ? String(matkulId) : null;
  const [segarkan, setSegarkan] = useState(0);
  const [hasil, setHasil] = useState({
    kunci: null,
    terkunci: false,
    kelompok: [],
    error: null,
  });

  const muatUlang = useCallback(() => {
    if (!kunciMatkul) return;
    setHasil((prev) => ({ ...prev, kunci: null }));
    setSegarkan((s) => s + 1);
  }, [kunciMatkul]);

  useEffect(() => {
    if (!kunciMatkul) return;
    let aktif = true;
    const kunciSaatIni = `${kunciMatkul}:${segarkan}`;
    daftarKelompok(kunciMatkul)
      .then((data) => {
        if (aktif) {
          setHasil({
            kunci: kunciSaatIni,
            terkunci: data.terkunci,
            kelompok: data.kelompok,
            error: null,
          });
        }
      })
      .catch(() => {
        if (aktif) {
          setHasil({
            kunci: kunciSaatIni,
            terkunci: false,
            kelompok: [],
            error: 'Gagal memuat data kelompok.',
          });
        }
      });
    return () => {
      aktif = false;
    };
  }, [kunciMatkul, segarkan]);

  if (!kunciMatkul) {
    return { terkunci: false, kelompok: [], loading: false, error: null, muatUlang };
  }

  const kunciAktif = `${kunciMatkul}:${segarkan}`;
  const loading = hasil.kunci !== kunciAktif;

  return {
    terkunci: loading ? false : hasil.terkunci,
    kelompok: loading ? [] : hasil.kelompok,
    loading,
    error: loading ? null : hasil.error,
    muatUlang,
  };
}

export default useKelompok;
