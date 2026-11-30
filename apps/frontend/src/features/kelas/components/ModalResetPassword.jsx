import { useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import Modal from '../../../components/Modal';
import { resetPasswordUser } from '../api/usersApi';
import { formatNamaPeran } from '../utils/peran';

// eslint-disable-next-line react/prop-types
function FormResetPassword({ user, onClose, onBerhasilReset }) {
  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [tampilBaru, setTampilBaru] = useState(false);
  const [tampilKonfirmasi, setTampilKonfirmasi] = useState(false);
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (passwordBaru.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.');
      return;
    }

    if (passwordBaru !== konfirmasiPassword) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setMengirim(true);
    try {
      // eslint-disable-next-line react/prop-types
      const hasil = await resetPasswordUser(user.id, passwordBaru);
      onBerhasilReset(hasil?.message || 'Kata sandi berhasil direset.', user);
    } catch (err) {
      const dataError = err.response?.data?.error;
      const pesanField = dataError?.fields?.passwordBaru;
      setError(pesanField || dataError?.message || 'Gagal mengatur ulang kata sandi.');
    } finally {
      setMengirim(false);
    }
  }

  // eslint-disable-next-line react/prop-types
  const daftarPeran = (user.roles || []).map(formatNamaPeran).join(', ');

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-md bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
        <span className="font-medium text-neutral-900">Peran akun:</span> {daftarPeran || '-'}
      </div>

      <p className="rounded-md bg-accent-50 p-2.5 text-xs text-accent-600">
        Kata sandi pengurus ini akan langsung diganti dan status akun terkunci (jika ada) akan
        dibuka. Pastikan kata sandi baru disampaikan kepada yang bersangkutan.
      </p>

      <div>
        <label
          htmlFor="reset-password-baru"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Kata Sandi Baru <span className="text-danger-500">*</span>
        </label>
        <div className="relative">
          <input
            id="reset-password-baru"
            type={tampilBaru ? 'text' : 'password'}
            value={passwordBaru}
            onChange={(e) => setPasswordBaru(e.target.value)}
            placeholder="Minimal 8 karakter"
            className="w-full rounded-md border border-neutral-200 py-2 pl-3 pr-10 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setTampilBaru((v) => !v)}
            aria-label={tampilBaru ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400 hover:text-neutral-700"
          >
            {tampilBaru ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="reset-password-konfirmasi"
          className="mb-1 block text-sm font-medium text-neutral-700"
        >
          Konfirmasi Kata Sandi Baru <span className="text-danger-500">*</span>
        </label>
        <div className="relative">
          <input
            id="reset-password-konfirmasi"
            type={tampilKonfirmasi ? 'text' : 'password'}
            value={konfirmasiPassword}
            onChange={(e) => setKonfirmasiPassword(e.target.value)}
            placeholder="Ulangi kata sandi baru"
            className="w-full rounded-md border border-neutral-200 py-2 pl-3 pr-10 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setTampilKonfirmasi((v) => !v)}
            aria-label={
              tampilKonfirmasi ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'
            }
            className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400 hover:text-neutral-700"
          >
            {tampilKonfirmasi ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">{error}</p>
      )}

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
          <span>{mengirim ? 'Menyimpan...' : 'Reset Kata Sandi'}</span>
        </button>
      </div>
    </form>
  );
}

// eslint-disable-next-line react/prop-types
function ModalResetPassword({ open, user, onClose, onBerhasilReset }) {
  if (!user) return null;

  return (
    // eslint-disable-next-line react/prop-types
    <Modal open={open} onClose={onClose} title={`Reset Kata Sandi, ${user.nama}`}>
      {open && (
        <FormResetPassword
          // eslint-disable-next-line react/prop-types
          key={user.id}
          user={user}
          onClose={onClose}
          onBerhasilReset={onBerhasilReset}
        />
      )}
    </Modal>
  );
}

export default ModalResetPassword;
