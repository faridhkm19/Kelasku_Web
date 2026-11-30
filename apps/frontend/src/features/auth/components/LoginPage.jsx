import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import logoKelasku from '../../../assets/logo-kelasku.png';

const POLA_NPM = /^\d{8}$/;

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [npm, setNpm] = useState('');
  const [password, setPassword] = useState('');
  const [tampilPassword, setTampilPassword] = useState(false);
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // FR-3: validasi format NPM 8 digit angka sebelum permintaan diproses
    if (!POLA_NPM.test(npm)) {
      setError('NPM harus terdiri dari 8 digit angka');
      return;
    }

    setMengirim(true);
    try {
      await login(npm, password);
      navigate('/');
    } catch (err) {
      const pesan = err.response?.data?.error?.message || 'Terjadi kesalahan, silakan coba lagi';
      setError(pesan);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-modal">
        <div className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-md border border-neutral-100 bg-white shadow-card">
            <img
              src={logoKelasku}
              alt="Logo KelasKu"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">KelasKu</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="npm" className="text-sm font-medium text-neutral-700">
                NPM
              </label>
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-500">
                (8 Digit Angka)
              </span>
            </div>
            <input
              id="npm"
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={npm}
              onChange={(e) => setNpm(e.target.value)}
              className="w-full rounded-md border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
              placeholder="Contoh: 10123456"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="password"
                type={tampilPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-neutral-200 py-2.5 pl-3.5 pr-10 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
                placeholder="Masukkan kata sandi"
              />
              <button
                type="button"
                onClick={() => setTampilPassword((sebelum) => !sebelum)}
                aria-label={tampilPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400 transition hover:text-neutral-700"
              >
                {tampilPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={mengirim}
            className="min-h-[40px] w-full rounded-md bg-primary-500 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            {mengirim ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs font-medium text-neutral-500">
          Lupa kata sandi? Hubungi Ketua Kelas
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
