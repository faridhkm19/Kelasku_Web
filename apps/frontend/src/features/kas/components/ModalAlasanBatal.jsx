/* eslint-disable react/prop-types */
import { useState } from 'react';
import Modal from '../../../components/Modal';

function ModalAlasanBatal({ open, onClose, onKonfirmasi }) {
  const [alasan, setAlasan] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!alasan.trim()) {
      setError('Alasan pembatalan wajib diisi.');
      return;
    }
    onKonfirmasi(alasan);
    setAlasan('');
    setError('');
  }

  return (
    <Modal open={open} onClose={onClose} title="Batalkan Transaksi">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Alasan Pembatalan <span className="text-danger-500">*</span>
          </label>
          <textarea
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            rows={3}
            placeholder="Jelaskan alasan pembatalan transaksi ini"
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
        </div>
        {error && <p className="text-sm text-danger-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Tutup
          </button>
          <button
            type="submit"
            className="min-h-[40px] rounded-md bg-danger-500 px-4 py-2 text-sm font-semibold text-white hover:bg-danger-600"
          >
            Batalkan Transaksi
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalAlasanBatal;
