import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { subscribeToast } from '../lib/toastBus';

const DURASI_TAMPIL_MS = 5000;

function ToastContainer() {
  const [daftarToast, setDaftarToast] = useState([]);

  useEffect(() => {
    const timers = new Map();
    const berhenti = subscribeToast((toast) => {
      setDaftarToast((prev) => [...prev, toast]);
      const timer = setTimeout(() => {
        timers.delete(toast.id);
        setDaftarToast((prev) => prev.filter((t) => t.id !== toast.id));
      }, DURASI_TAMPIL_MS);
      timers.set(toast.id, timer);
    });

    return () => {
      berhenti();
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  function tutup(id) {
    setDaftarToast((prev) => prev.filter((t) => t.id !== id));
  }

  if (daftarToast.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2">
      {daftarToast.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className="flex items-center justify-between gap-3 rounded-md bg-danger-500 px-4 py-3 text-sm text-white shadow-modal"
        >
          <span>{toast.pesan}</span>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => tutup(toast.id)}
            className="shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
