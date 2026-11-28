/* eslint-disable react/prop-types */
import Badge from '../../../components/Badge';

function DaftarPembayaran({ pembayaran, bolehKelola, onCentang, onBatal }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">Status Pembayaran Iuran</h3>
      <ul className="divide-y divide-neutral-200">
        {pembayaran.map((p) => (
          <li key={p.id} className="flex items-center justify-between py-2 text-sm">
            <div>
              <span className="text-neutral-900">{p.nama}</span>
              <span className="ml-2 text-xs text-neutral-400">({p.npm})</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={p.sudahBayar ? 'aktif' : 'nonaktif'}>
                {p.sudahBayar ? 'Sudah Bayar' : 'Belum Bayar'}
              </Badge>
              {bolehKelola && !p.sudahBayar && (
                <button
                  type="button"
                  onClick={() => onCentang(p.id)}
                  className="rounded-md border border-success-700 px-2 py-1 text-xs font-medium text-success-700 hover:bg-success-50"
                >
                  Centang
                </button>
              )}
              {bolehKelola && p.sudahBayar && (
                <button
                  type="button"
                  onClick={() => onBatal(p.pembayaranId)}
                  className="rounded-md px-2 py-1 text-xs font-medium text-danger-500 hover:bg-danger-50"
                >
                  Batal
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DaftarPembayaran;
