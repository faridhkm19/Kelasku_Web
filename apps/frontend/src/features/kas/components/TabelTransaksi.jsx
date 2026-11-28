/* eslint-disable react/prop-types */
import { useState } from 'react';
import Badge from '../../../components/Badge';
import Pagination from '../../../components/Pagination';
import { formatRupiah } from '../../../utils/format';

const UKURAN_HALAMAN = 10;

function labelJenis(jenis) {
  if (jenis === 'PEMASUKAN') return 'Pemasukan';
  if (jenis === 'PENGELUARAN') return 'Pengeluaran';
  return 'Saldo Awal';
}

function varianJenis(jenis) {
  if (jenis === 'PENGELUARAN') return 'pengeluaran';
  return 'pemasukan';
}

function TabelTransaksi({ transaksi, bolehKelola, onBatal }) {
  const [halaman, setHalaman] = useState(1);
  const totalHalaman = Math.max(1, Math.ceil(transaksi.length / UKURAN_HALAMAN));
  const dataHalamanIni = transaksi.slice(
    (halaman - 1) * UKURAN_HALAMAN,
    halaman * UKURAN_HALAMAN,
  );

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">Riwayat Transaksi</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <th className="px-3 py-2">No Invoice</th>
              <th className="px-3 py-2">Tanggal</th>
              <th className="px-3 py-2">Jenis</th>
              <th className="px-3 py-2">Keterangan</th>
              <th className="px-3 py-2">Nominal</th>
              <th className="px-3 py-2">Bukti</th>
              {bolehKelola && <th className="px-3 py-2 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {dataHalamanIni.map((t) => (
              <tr
                key={t.id}
                className={`border-b border-neutral-200 ${t.dibatalkanAt ? 'opacity-50' : ''}`}
              >
                <td className="px-3 py-3 text-neutral-500">{t.noInvoice}</td>
                <td className="px-3 py-3 text-neutral-500">
                  {new Date(t.tanggal).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                </td>
                <td className="px-3 py-3">
                  <Badge variant={varianJenis(t.jenis)}>{labelJenis(t.jenis)}</Badge>
                </td>
                <td className="px-3 py-3 text-neutral-900">
                  {t.keterangan}
                  {t.dibatalkanAt && (
                    <p className="text-xs text-danger-500">Dibatalkan, {t.alasanBatal}</p>
                  )}
                </td>
                <td className="px-3 py-3 text-neutral-900">{formatRupiah(t.nominal)}</td>
                <td className="px-3 py-3">
                  {t.buktiLink ? (
                    <a
                      href={t.buktiLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-500 hover:underline"
                    >
                      Lihat
                    </a>
                  ) : (
                    <span className="text-neutral-400">-</span>
                  )}
                </td>
                {bolehKelola && (
                  <td className="px-3 py-3 text-right">
                    {t.jenis !== 'SALDO_AWAL' && !t.dibatalkanAt && (
                      <button
                        type="button"
                        onClick={() => onBatal(t.id)}
                        className="rounded-md px-3 py-1 text-xs font-medium text-danger-500 hover:bg-danger-50"
                      >
                        Batal
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        halaman={halaman}
        totalHalaman={totalHalaman}
        totalData={transaksi.length}
        onGanti={setHalaman}
      />
    </div>
  );
}

export default TabelTransaksi;
