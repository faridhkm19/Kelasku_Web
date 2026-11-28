import { useState } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import useKasBulan from '../hooks/useKasBulan';
import KartuStatistik from './KartuStatistik';
import DonutPelunasan from './DonutPelunasan';
import DaftarPembayaran from './DaftarPembayaran';
import TabelTransaksi from './TabelTransaksi';
import { formatRupiah } from '../../../utils/format';

function bulanSekarang() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function labelBulan(bulanStr) {
  const [tahun, bulan] = bulanStr.split('-').map(Number);
  return new Date(tahun, bulan - 1, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

function geserBulan(bulanStr, delta) {
  const [tahun, bulan] = bulanStr.split('-').map(Number);
  const d = new Date(tahun, bulan - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function KasPage() {
  const [bulan, setBulan] = useState(bulanSekarang);
  const { rekap, pembayaran, transaksi, loading, error } = useKasBulan(bulan);

  const sudahBayarCount = pembayaran.filter((p) => p.sudahBayar).length;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between rounded-lg bg-white p-4 shadow-card md:mb-6 md:p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
            <Wallet size={16} />
          </span>
          <h2 className="text-base font-semibold text-neutral-900 md:text-lg">
            Kas Kelas, {labelBulan(bulan)}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Bulan sebelumnya"
            onClick={() => setBulan((b) => geserBulan(b, -1))}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="Bulan berikutnya"
            onClick={() => setBulan((b) => geserBulan(b, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {loading && <p className="text-neutral-500">Memuat data kas...</p>}
      {error && <p className="text-sm text-danger-500">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-4 grid gap-3 md:mb-6 md:grid-cols-3">
            <KartuStatistik
              icon={Wallet}
              iconBg="bg-primary-100"
              iconColor="text-primary-700"
              label="Iuran"
              value={`${sudahBayarCount}/${pembayaran.length} Sudah Bayar`}
            />
            <KartuStatistik
              icon={TrendingUp}
              iconBg="bg-success-50"
              iconColor="text-success-700"
              label="Pemasukan"
              value={formatRupiah(rekap.totalPemasukan)}
            />
            <KartuStatistik
              icon={TrendingDown}
              iconBg="bg-accent-100"
              iconColor="text-accent-600"
              label="Pengeluaran"
              value={formatRupiah(rekap.totalPengeluaran)}
            />
          </div>

          <div className="mb-4 flex items-center gap-4 rounded-lg bg-white p-4 shadow-card md:mb-6 md:p-6">
            <DonutPelunasan persentase={rekap.persentasePelunasan} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Saldo Akhir
              </p>
              <p className="text-xl font-bold text-neutral-900 md:text-2xl">
                {formatRupiah(rekap.saldoAkhir)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {sudahBayarCount} dari {pembayaran.length} mahasiswa sudah membayar bulan ini
              </p>
            </div>
          </div>

          <div className="mb-4 md:mb-6">
            <DaftarPembayaran
              pembayaran={pembayaran}
              bolehKelola={false}
              onCentang={() => {}}
              onBatal={() => {}}
            />
          </div>

          <TabelTransaksi transaksi={transaksi} bolehKelola={false} onBatal={() => {}} />
        </>
      )}
    </div>
  );
}

export default KasPage;
