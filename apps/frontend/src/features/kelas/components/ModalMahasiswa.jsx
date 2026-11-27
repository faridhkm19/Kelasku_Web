import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import Modal from '../../../components/Modal';
import { detailMahasiswa, tambahMahasiswa, updateMahasiswa } from '../api/mahasiswaApi';

const KOSONG = { npm: '', nama: '', email: '', noHp: '' };

// eslint-disable-next-line react/prop-types
function FormMahasiswa({ id, onClose, onBerhasilSimpan }) {
  const mode = id ? 'edit' : 'tambah';
  const [form, setForm] = useState(KOSONG);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [memuat, setMemuat] = useState(mode === 'edit');
  const [mengirim, setMengirim] = useState(false);

  // System_Design.md Bagian 7.4: email & noHp hanya diambil lewat endpoint detail
  useEffect(() => {
    if (mode !== 'edit') return;
    let aktif = true;
    detailMahasiswa(id)
      .then((data) => {
        if (aktif) {
          setForm({
            npm: data.npm ?? '',
            nama: data.nama ?? '',
            email: data.email ?? '',
            noHp: data.noHp ?? '',
          });
        }
      })
      .catch(() => {
        if (aktif) setError('Gagal memuat data mahasiswa.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [id, mode]);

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
    setMengirim(true);
    try {
      if (mode === 'tambah') {
        await tambahMahasiswa(form);
      } else {
        await updateMahasiswa(id, form);
      }
      onBerhasilSimpan();
    } catch (err) {
      const dataError = err.response?.data?.error;
      if (dataError?.fields) {
        setFieldErrors(dataError.fields);
      }
      setError(dataError?.message || 'Gagal menyimpan data mahasiswa.');
    } finally {
      setMengirim(false);
    }
  }

  if (memuat) {
    return <p className="text-sm text-neutral-500">Memuat data...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          NPM <span className="text-danger-500">*</span>
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={8}
          placeholder="Contoh: 10124441"
          value={form.npm}
          onChange={(e) => ubahField('npm', e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
        {fieldErrors.npm && <p className="mt-1 text-xs text-danger-500">{fieldErrors.npm}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Nama Lengkap <span className="text-danger-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Nama Lengkap"
          value={form.nama}
          onChange={(e) => ubahField('nama', e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
        />
        {fieldErrors.nama && <p className="mt-1 text-xs text-danger-500">{fieldErrors.nama}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Email <span className="text-danger-500">*</span>
          </label>
          <input
            type="email"
            placeholder="nama@student.gunadarma.ac.id"
            value={form.email}
            onChange={(e) => ubahField('email', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-danger-500">{fieldErrors.email}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Nomor HP <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            placeholder="08123456789"
            value={form.noHp}
            onChange={(e) => ubahField('noHp', e.target.value)}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          {fieldErrors.noHp && <p className="mt-1 text-xs text-danger-500">{fieldErrors.noHp}</p>}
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
function ModalMahasiswa({ open, id, onClose, onBerhasilSimpan }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={id ? 'Edit Data Mahasiswa' : 'Tambah Data Mahasiswa'}
    >
      {open && (
        <FormMahasiswa
          key={id ?? 'tambah'}
          id={id}
          onClose={onClose}
          onBerhasilSimpan={onBerhasilSimpan}
        />
      )}
    </Modal>
  );
}

export default ModalMahasiswa;
