import { useCallback, useEffect, useState } from 'react';
import { daftarMateri } from '../api/materiApi';

function useMateri(params) {
  const kunciParams = params ? JSON.stringify(params) : null;
  const [segarkan, setSegarkan] = useState(0);
  const [hasil, setHasil] = useState({ kunci: null, data: [], error: null });

  const muatUlang = useCallback(() => {
    if (!kunciParams) return;
    setHasil((prev) => ({ ...prev, kunci: null }));
    setSegarkan((s) => s + 1);
  }, [kunciParams]);

  useEffect(() => {
    if (!kunciParams) return;
    let aktif = true;
    const parsed = JSON.parse(kunciParams);
    daftarMateri(parsed)
      .then((data) => {
        if (aktif) setHasil({ kunci: `${kunciParams}:${segarkan}`, data, error: null });
      })
      .catch(() => {
        if (aktif) {
          setHasil({
            kunci: `${kunciParams}:${segarkan}`,
            data: [],
            error: 'Gagal memuat daftar materi.',
          });
        }
      });
    return () => {
      aktif = false;
    };
  }, [kunciParams, segarkan]);

  if (!kunciParams) {
    return { data: [], loading: false, error: null, muatUlang };
  }

  const kunciAktif = `${kunciParams}:${segarkan}`;
  const loading = hasil.kunci !== kunciAktif;

  return {
    data: loading ? [] : hasil.data,
    loading,
    error: loading ? null : hasil.error,
    muatUlang,
  };
}

export default useMateri;
