import { useState } from 'react';
import { Check, Link as LinkIcon } from 'lucide-react';
import Modal from '../../../components/Modal';
import { tambahMateri, updateMateri } from '../api/materiApi';

const KOSONG = {
  matkulId: '',
  jenis: '',
  judul: '',
  deskripsi: '',
  link: '',
  tanggal: '',
  pertemuanKe: 1,
};

function buatNilaiAwal(data, matkulPilihan) {
  if (!data) {
    return { ...KOSONG, matkulId: matkulPilihan[0]?.id ?? '' };
  }
  return {
    matkulId: data.matkulId,
    jenis: data.jenis ?? '',
    judul: data.judul ?? '',
    deskripsi: data.deskripsi ?? '',
    link: data.link ?? '',
    tanggal: data.tanggal ? data.tanggal.slice(0, 10) : '',
    pertemuanKe: data.pertemuanKe ?? 1,
  };
}

// eslint-disable-next-line react/prop-types
function FormMateri({ data, matkulPilihan, onClose, onBerhasilSimpan }) {
  const mode = data ? 'edit' : 'tambah';
  const [form, setForm] = useState(() => buatNilaiAwal(data, matkulPilihan));
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [mengirim, setMengirim] = useState(false);

  function ubahField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const payload = {
      matkulId: Number(form.matkulId),
      jenis: form.jenis,
      judul: form.judul,
      deskripsi: form.deskripsi || undefined,
      link: form.link,
      tanggal: form.tanggal,
      pertemuanKe: Number(form.pertemuanKe),
    };

    setMengirim(true);
    try {
      if (mode === 'tambah') {
        await tambahMateri(payload);
      } else {
        // eslint-disable-next-line react/prop-types
        await updateMateri(data.id, payload);
      }
      onBerhasilSimpan();
    } catch (err) {
      const dataError = err.response?.data?.error;
      if (dataError?.fields) {
        setFieldErrors(dataError.fields);
      }
      setError(dataError?.message || 'Gagal menyimpan materi.');
    } finally {
      setMengirim(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Mata Kuliah <span className="text-danger-500">*</span>
        </label>
        <select
          value={form.matkulId}
          onChange={(e) => ubahField('matkulId', e.target.value)}
          className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        >
          {/* eslint-disable-next-line react/prop-types */}
          {matkulPilihan.map((mk) => (
            <option key={mk.id} value={mk.id}>
              {mk.nama}
            </option>
          ))}
        </select>
        {fieldErrors.matkulId && (
          <p className="mt-1 text-xs text-danger-500">{fieldErrors.matkulId}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Jenis <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            value={form.jenis}
            onChange={(e) => ubahField('jenis', e.target.value)}
            placeholder="Contoh: Slide, Rekaman, Modul"
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.jenis && <p className="mt-1 text-xs text-danger-500">{fieldErrors.jenis}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Pertemuan Ke <span className="text-danger-500">*</span>
          </label>
          <input
            type="number"
            min={1}
            max={16}
            value={form.pertemuanKe}
            onChange={(e) => ubahField('pertemuanKe', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.pertemuanKe && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.pertemuanKe}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Judul Materi <span className="text-danger-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Cth. Pertemuan 05 - Prototyping & Interaction Design"
          value={form.judul}
          onChange={(e) => ubahField('judul', e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
        {fieldErrors.judul && <p className="mt-1 text-xs text-danger-500">{fieldErrors.judul}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Deskripsi</label>
        <textarea
          placeholder="Ringkasan materi perkuliahan..."
          value={form.deskripsi}
          onChange={(e) => ubahField('deskripsi', e.target.value)}
          rows={2}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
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
          {fieldErrors.tanggal && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.tanggal}</p>
          )}
        </div>
        {/* Design_System.md Bagian 6.5: materi disimpan sebagai tautan eksternal */}
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Tautan Materi <span className="text-danger-500">*</span>
          </label>
          <div className="relative">
            <LinkIcon
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="url"
              value={form.link}
              onChange={(e) => ubahField('link', e.target.value)}
              placeholder="Tempel tautan Google Drive atau sumber lainnya"
              className="w-full rounded-md border border-neutral-200 py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
            />
          </div>
          {fieldErrors.link && <p className="mt-1 text-xs text-danger-500">{fieldErrors.link}</p>}
        </div>
      </div>

      {error && <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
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
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-400"
        >
          <Check size={16} />
          <span>{mengirim ? 'Menyimpan...' : 'Simpan Materi'}</span>
        </button>
      </div>
    </form>
  );
}

// eslint-disable-next-line react/prop-types
function ModalMateri({ open, data, matkulPilihan, onClose, onBerhasilSimpan }) {
  return (
    <Modal open={open} onClose={onClose} title={data ? 'Edit Materi' : 'Tambah Materi'}>
      {open && (
        <FormMateri
          // eslint-disable-next-line react/prop-types
          key={data?.id ?? 'tambah'}
          data={data}
          matkulPilihan={matkulPilihan}
          onClose={onClose}
          onBerhasilSimpan={onBerhasilSimpan}
        />
      )}
    </Modal>
  );
}

export default ModalMateri;
