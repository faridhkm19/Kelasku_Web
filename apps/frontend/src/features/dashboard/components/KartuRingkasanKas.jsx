import { Link } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { formatRupiah } from '../../../utils/format';

// eslint-disable-next-line react/prop-types
function KartuRingkasanKas({ ringkasanKas }) {
  const kas = ringkasanKas ?? {
    totalPemasukan: 0,
    totalPengeluaran: 0,
    saldoAkhir: 0,
    persentasePelunasan: 0,
  };
  const persen = Math.min(100, Math.max(0, Math.round(kas.persentasePelunasan ?? 0)));
  const bulanIni = new Date().toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
            <Wallet size={16} />
          </span>
          <h2 className="text-base font-semibold text-neutral-900">Kas Kelas</h2>
        </div>
        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-500">
          {bulanIni}
        </span>
      </div>

      {/* NFR-18: nominal kas ditampilkan dalam rupiah tanpa desimal */}
      <div className="rounded-lg bg-primary-50 p-4">
        <p className="text-xs text-neutral-500">Total Saldo Saat Ini</p>
        <p className="mt-1 text-2xl font-extrabold text-neutral-900">
          {formatRupiah(kas.saldoAkhir)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-primary-100 pt-3 text-sm">
          <div>
            <p className="text-xs text-neutral-500">Pemasukan</p>
            <p className="mt-0.5 font-semibold text-success-700">
              +{formatRupiah(kas.totalPemasukan)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Pengeluaran</p>
            <p className="mt-0.5 font-semibold text-accent-600">
              -{formatRupiah(kas.totalPengeluaran)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-500">Pelunasan Iuran Bulanan</span>
          <span className="font-semibold text-primary-500">{persen}% Lunas</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-primary-100">
          <div
            className="h-full rounded-full bg-primary-500 transition-all"
            style={{ width: `${persen}%` }}
          />
        </div>
      </div>

      <Link
        to="/kas"
        className="mt-4 flex min-h-[40px] w-full items-center justify-center rounded-md bg-primary-50 text-sm font-medium text-primary-500 transition hover:bg-primary-100"
      >
        Lihat Detail Kas →
      </Link>
    </div>
  );
}

export default KartuRingkasanKas;
