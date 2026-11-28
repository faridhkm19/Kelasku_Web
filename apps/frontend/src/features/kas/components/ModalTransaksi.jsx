/* eslint-disable react/prop-types */
import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Link as LinkIcon } from 'lucide-react';
import Modal from '../../../components/Modal';
import { tambahTransaksi } from '../api/kasApi';

const KOSONG = {
  jenis: 'PEMASUKAN',
  tanggal: '',
  keterangan: '',
  nominal: '',
  buktiLink: '',
};

function ModalTransaksi({ open, bulan, onClose, onBerhasilSimpan }) {
  const [form, setForm] = useState(KOSONG);
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  function ubahField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // FR-40: cermin validasi backend, bukti wajib untuk pengeluaran
    if (form.jenis === 'PENGELUARAN' && !form.buktiLink) {
      setError('Tautan bukti wajib diisi untuk transaksi pengeluaran.');
      return;
    }

    const payload = {
      jenis: form.jenis,
      tanggal: form.tanggal,
      keterangan: form.keterangan,
      nominal: Number(form.nominal),
      buktiLink: form.buktiLink || undefined,
    };

    setMengirim(true);
    try {
      await tambahTransaksi(bulan, payload);
      setForm(KOSONG);
      onBerhasilSimpan();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Gagal menyimpan transaksi.');
    } finally {
      setMengirim(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Tambah Transaksi">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-700">
            Jenis Transaksi <span className="text-danger-500">*</span>
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              {
                nilai: 'PEMASUKAN',
                judul: 'Pemasukan',
                ket: 'Uang masuk ke kas',
                Ikon: ArrowDownLeft,
              },
              {
                nilai: 'PENGELUARAN',
                judul: 'Pengeluaran',
                ket: 'Uang keluar dari kas',
                Ikon: ArrowUpRight,
              },
            ].map(({ nilai, judul, ket, Ikon }) => {
              const terpilih = form.jenis === nilai;
              return (
                <button
                  key={nilai}
                  type="button"
                  onClick={() => ubahField('jenis', nilai)}
                  className={`flex items-center justify-between rounded-md border p-3 text-left transition ${
                    terpilih
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-neutral-200 bg-white hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-md ${
                        terpilih
                          ? 'bg-primary-100 text-primary-500'
                          : 'bg-neutral-50 text-neutral-400'
                      }`}
                    >
                      <Ikon size={16} />
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          terpilih ? 'text-primary-700' : 'text-neutral-900'
                        }`}
                      >
                        {judul}
                      </p>
                      <p className="text-xs text-neutral-500">{ket}</p>
                    </div>
                  </div>
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      terpilih ? 'border-primary-500' : 'border-neutral-300'
                    }`}
                  >
                    {terpilih && <span className="h-2 w-2 rounded-full bg-primary-500" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Tanggal <span className="text-danger-500">*</span>
            </label>
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) => ubahField('tanggal', e.target.value)}
              className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Nominal (Rupiah) <span className="text-danger-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              placeholder="Cth. 50000"
              value={form.nominal}
              onChange={(e) => ubahField('nominal', e.target.value)}
              className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Keterangan <span className="text-danger-500">*</span>
          </label>
          <textarea
            rows={2}
            value={form.keterangan}
            onChange={(e) => ubahField('keterangan', e.target.value)}
            placeholder="Cth. Pembayaran iuran kas atau pembelian perlengkapan kelas"
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
        </div>

        {/* Design_System.md Bagian 6.5: bukti transaksi disimpan sebagai tautan eksternal */}
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Tautan Bukti{' '}
            {form.jenis === 'PENGELUARAN' ? (
              <span className="text-danger-500">*</span>
            ) : (
              <span className="font-normal text-neutral-400">(opsional)</span>
            )}
          </label>
          <div className="rounded-md border border-dashed border-neutral-200 bg-neutral-50 p-3">
            <div className="relative">
              <LinkIcon
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="url"
                value={form.buktiLink}
                onChange={(e) => ubahField('buktiLink', e.target.value)}
                placeholder="Tempel tautan Google Drive atau sumber lainnya"
                className="w-full rounded-md border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-neutral-500">
              {form.jenis === 'PENGELUARAN'
                ? 'Wajib diawali http:// atau https:// untuk transaksi pengeluaran.'
                : 'Opsional. Diawali http:// atau https:// jika diisi.'}
            </p>
          </div>
        </div>

        {error && <p className="text-sm text-danger-500">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={mengirim}
            className="min-h-[40px] rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            {mengirim ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalTransaksi;
