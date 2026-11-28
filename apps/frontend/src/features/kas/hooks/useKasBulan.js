import { useCallback, useEffect, useState } from 'react';
import { ambilKasBulan } from '../api/kasApi';

const KOSONG = {
  rekap: { totalPemasukan: 0, totalPengeluaran: 0, saldoAkhir: 0, persentasePelunasan: 0 },
  pembayaran: [],
  transaksi: [],
};

function useKasBulan(bulan) {
  const [segarkan, setSegarkan] = useState(0);
  const [hasil, setHasil] = useState({
    kunci: null,
    data: KOSONG,
    error: null,
  });

  const muatUlang = useCallback(() => {
    setHasil((prev) => ({ ...prev, kunci: null }));
    setSegarkan((s) => s + 1);
  }, []);

  useEffect(() => {
    let aktif = true;
    const kunciSaatIni = `${bulan}:${segarkan}`;
    ambilKasBulan(bulan)
      .then((data) => {
        if (aktif) {
          setHasil({ kunci: kunciSaatIni, data, error: null });
        }
      })
      .catch(() => {
        if (aktif) {
          setHasil({
            kunci: kunciSaatIni,
            data: KOSONG,
            error: 'Gagal memuat data kas bulan ini.',
          });
        }
      });

    return () => {
      aktif = false;
    };
  }, [bulan, segarkan]);

  const kunciAktif = `${bulan}:${segarkan}`;
  const loading = hasil.kunci !== kunciAktif;
  const dataAktif = loading ? KOSONG : hasil.data;

  return {
    ...dataAktif,
    loading,
    error: loading ? null : hasil.error,
    muatUlang,
  };
}

export default useKasBulan;
