import { Loader2 } from 'lucide-react';
import useStatusServer from '../hooks/useStatusServer';

function IndikatorServerBangun() {
  const sedangBangun = useStatusServer();

  if (!sedangBangun) return null;

  // NFR-7 & Architecture.md Bagian 6.5: keterangan server sedang disiapkan saat cold start
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-primary-500 px-4 py-2 text-sm text-white shadow-card">
      <Loader2 size={16} className="shrink-0 animate-spin" />
      <span>Server sedang disiapkan, mohon tunggu sebentar...</span>
    </div>
  );
}

export default IndikatorServerBangun;
