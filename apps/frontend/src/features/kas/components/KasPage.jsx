import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import useKasBulan from '../hooks/useKasBulan';
import { batalkanPembayaran, batalkanTransaksi, catatPembayaran } from '../api/kasApi';
import KartuStatistik from './KartuStatistik';
import DonutPelunasan from './DonutPelunasan';
import DaftarPembayaran from './DaftarPembayaran';
import TabelTransaksi from './TabelTransaksi';
import ModalTransaksi from './ModalTransaksi';
import ModalAlasanBatal from './ModalAlasanBatal';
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
  const { roles } = useAuth();
  const [bulan, setBulan] = useState(bulanSekarang);
  const { rekap, pembayaran, transaksi, loading, error, muatUlang } = useKasBulan(bulan);
  const [modalTransaksiTerbuka, setModalTransaksiTerbuka] = useState(false);
  const [idTransaksiDibatalkan, setIdTransaksiDibatalkan] = useState(null);
  const [errorAksi, setErrorAksi] = useState('');

  // System_Design.md Bagian 7.1: hanya Bendahara yang dapat mengelola kas
  const bolehKelola = roles.includes('BENDAHARA');

  const sudahBayarCount = pembayaran.filter((p) => p.sudahBayar).length;

  async function handleCentang(mahasiswaId) {
    setErrorAksi('');
    try {
      await catatPembayaran(bulan, mahasiswaId);
      muatUlang();
    } catch (err) {
      setErrorAksi(err.response?.data?.error?.message || 'Gagal mencatat pembayaran.');
    }
  }

  async function handleBatalPembayaran(pembayaranId) {
    // NFR-13, Architecture.md Bagian 9: konfirmasi sebelum tindakan permanen
    const yakin = window.confirm(
      'Batalkan pembayaran ini? Riwayat tetap tersimpan, mahasiswa akan kembali berstatus belum bayar.',
    );
    if (!yakin) return;

    setErrorAksi('');
    try {
      await batalkanPembayaran(pembayaranId);
      muatUlang();
    } catch (err) {
      setErrorAksi(err.response?.data?.error?.message || 'Gagal membatalkan pembayaran.');
    }
  }

  async function handleKonfirmasiBatalTransaksi(alasan) {
    setErrorAksi('');
    try {
      await batalkanTransaksi(idTransaksiDibatalkan, alasan);
      muatUlang();
    } catch (err) {
      setErrorAksi(err.response?.data?.error?.message || 'Gagal membatalkan transaksi.');
    } finally {
      setIdTransaksiDibatalkan(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-4 shadow-card md:mb-6 md:p-6">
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
          {bolehKelola && (
            <button
              type="button"
              onClick={() => setModalTransaksiTerbuka(true)}
              className="flex min-h-[40px] items-center gap-1 rounded-md bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600"
            >
              <Plus size={16} /> Tambah Transaksi
            </button>
          )}
        </div>
      </div>

      {loading && <p className="text-neutral-500">Memuat data kas...</p>}
      {error && <p className="text-sm text-danger-500">{error}</p>}

      {!loading && !error && (
        <>
          {errorAksi && <p className="mb-3 text-sm text-danger-500">{errorAksi}</p>}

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
              bolehKelola={bolehKelola}
              onCentang={handleCentang}
              onBatal={handleBatalPembayaran}
            />
          </div>

          <TabelTransaksi
            transaksi={transaksi}
            bolehKelola={bolehKelola}
            onBatal={(id) => setIdTransaksiDibatalkan(id)}
          />
        </>
      )}

      {bolehKelola && (
        <>
          <ModalTransaksi
            open={modalTransaksiTerbuka}
            bulan={bulan}
            onClose={() => setModalTransaksiTerbuka(false)}
            onBerhasilSimpan={() => {
              setModalTransaksiTerbuka(false);
              muatUlang();
            }}
          />
          <ModalAlasanBatal
            open={Boolean(idTransaksiDibatalkan)}
            onClose={() => setIdTransaksiDibatalkan(null)}
            onKonfirmasi={handleKonfirmasiBatalTransaksi}
          />
        </>
      )}
    </div>
  );
}

export default KasPage;
