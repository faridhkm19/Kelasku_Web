/* eslint-disable react/prop-types */
import Modal from './Modal';

const GAYA_TOMBOL = {
  primary: 'bg-primary-500 text-white hover:bg-primary-600',
  danger: 'bg-danger-500 text-white hover:bg-danger-600',
};

function ModalKonfirmasi({
  open,
  judul,
  pesan,
  catatan,
  labelKonfirmasi = 'Ya, Lanjutkan',
  varian = 'primary',
  memproses = false,
  onBatal,
  onKonfirmasi,
}) {
  return (
    <Modal open={open} onClose={memproses ? undefined : onBatal} title={judul} panelClassName="max-w-md p-6">
      <div className="space-y-4">
        <p className="text-sm text-neutral-700">{pesan}</p>

        {catatan && (
          <p className="rounded-md bg-accent-50 p-2.5 text-xs leading-relaxed text-accent-600">
            {catatan}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-neutral-200 pt-3">
          <button
            type="button"
            onClick={onBatal}
            disabled={memproses}
            className="min-h-[40px] rounded-md border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKonfirmasi}
            disabled={memproses}
            className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-semibold disabled:bg-neutral-200 disabled:text-neutral-400 ${
              GAYA_TOMBOL[varian] ?? GAYA_TOMBOL.primary
            }`}
          >
            {memproses ? 'Memproses...' : labelKonfirmasi}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ModalKonfirmasi;
