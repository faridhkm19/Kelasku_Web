import { useState } from 'react';
import { Check } from 'lucide-react';
import Modal from '../../../components/Modal';
import { tambahMataKuliah, updateMataKuliah } from '../api/mataKuliahApi';
import useUsers from '../hooks/useUsers';

const HARI_VALUES = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];

const KOSONG = {
  kode: '',
  nama: '',
  sks: 2,
  dosen: '',
  pjId: '',
  hari: 'SENIN',
  jamMulai: '08:00',
  jamSelesai: '10:00',
  ruang: '',
};

function buatNilaiAwal(data) {
  if (!data) return KOSONG;
  return {
    kode: data.kode ?? '',
    nama: data.nama ?? '',
    sks: data.sks ?? 2,
    dosen: data.dosen ?? '',
    pjId: data.pjId ?? '',
    hari: data.hari ?? 'SENIN',
    jamMulai: data.jamMulai ?? '08:00',
    jamSelesai: data.jamSelesai ?? '10:00',
    ruang: data.ruang ?? '',
  };
}

// eslint-disable-next-line react/prop-types
function FormMataKuliah({ data, onClose, onBerhasilSimpan }) {
  const mode = data ? 'edit' : 'tambah';
  const [form, setForm] = useState(() => buatNilaiAwal(data));
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [mengirim, setMengirim] = useState(false);
  const { data: users, loading: loadingUsers, error: errorUsers } = useUsers();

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

    // Cermin validasi backend, System_Design.md Bagian 2.1
    if (form.jamSelesai <= form.jamMulai) {
      setError('Jam selesai harus lebih besar dari jam mulai');
      return;
    }

    const payload = {
      ...form,
      sks: Number(form.sks),
      pjId: form.pjId === '' ? null : Number(form.pjId),
    };

    setMengirim(true);
    try {
      if (mode === 'tambah') {
        await tambahMataKuliah(payload);
      } else {
        // eslint-disable-next-line react/prop-types
        await updateMataKuliah(data.id, payload);
      }
      onBerhasilSimpan();
    } catch (err) {
      const dataError = err.response?.data?.error;
      if (dataError?.fields) {
        setFieldErrors(dataError.fields);
      }
      setError(dataError?.message || 'Gagal menyimpan data mata kuliah.');
    } finally {
      setMengirim(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Kode <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: MK001"
            value={form.kode}
            onChange={(e) => ubahField('kode', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.kode && <p className="mt-1 text-xs text-danger-500">{fieldErrors.kode}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            SKS <span className="text-danger-500">*</span>
          </label>
          <input
            type="number"
            min={1}
            max={6}
            value={form.sks}
            onChange={(e) => ubahField('sks', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.sks && <p className="mt-1 text-xs text-danger-500">{fieldErrors.sks}</p>}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Nama Mata Kuliah <span className="text-danger-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Nama mata kuliah"
          value={form.nama}
          onChange={(e) => ubahField('nama', e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
        {fieldErrors.nama && <p className="mt-1 text-xs text-danger-500">{fieldErrors.nama}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Dosen <span className="text-danger-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Nama dosen pengampu"
          value={form.dosen}
          onChange={(e) => ubahField('dosen', e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
        {fieldErrors.dosen && <p className="mt-1 text-xs text-danger-500">{fieldErrors.dosen}</p>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Hari <span className="text-danger-500">*</span>
          </label>
          <select
            value={form.hari}
            onChange={(e) => ubahField('hari', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          >
            {HARI_VALUES.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Jam Mulai <span className="text-danger-500">*</span>
          </label>
          <input
            type="time"
            value={form.jamMulai}
            onChange={(e) => ubahField('jamMulai', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.jamMulai && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.jamMulai}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Jam Selesai <span className="text-danger-500">*</span>
          </label>
          <input
            type="time"
            value={form.jamSelesai}
            onChange={(e) => ubahField('jamSelesai', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.jamSelesai && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.jamSelesai}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Ruang <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: D432"
            value={form.ruang}
            onChange={(e) => ubahField('ruang', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.ruang && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.ruang}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">PJ Mata Kuliah</label>
          <select
            value={form.pjId}
            onChange={(e) => ubahField('pjId', e.target.value)}
            disabled={loadingUsers}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none disabled:bg-neutral-50"
          >
            <option value="">Belum ditetapkan</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nama} ({u.roles.join(', ')})
              </option>
            ))}
          </select>
          {errorUsers && <p className="mt-1 text-xs text-danger-500">{errorUsers}</p>}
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
          <span>{mengirim ? 'Menyimpan...' : 'Simpan Data'}</span>
        </button>
      </div>
    </form>
  );
}

// eslint-disable-next-line react/prop-types
function ModalMataKuliah({ open, data, onClose, onBerhasilSimpan }) {
  return (
    <Modal open={open} onClose={onClose} title={data ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}>
      {open && (
        <FormMataKuliah
          // eslint-disable-next-line react/prop-types
          key={data?.id ?? 'tambah'}
          data={data}
          onClose={onClose}
          onBerhasilSimpan={onBerhasilSimpan}
        />
      )}
    </Modal>
  );
}

export default ModalMataKuliah;
