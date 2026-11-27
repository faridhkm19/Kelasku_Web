import { ChevronLeft, ChevronRight } from 'lucide-react';

// eslint-disable-next-line react/prop-types
function Pagination({ halaman, totalHalaman, totalData, onGanti }) {
  if (totalHalaman <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-neutral-500">
      <p>{totalData} data</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onGanti(halaman - 1)}
          disabled={halaman === 1}
          aria-label="Halaman sebelumnya"
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-neutral-50 disabled:text-neutral-300"
        >
          <ChevronLeft size={16} />
        </button>
        <span>
          {halaman} / {totalHalaman}
        </span>
        <button
          type="button"
          onClick={() => onGanti(halaman + 1)}
          disabled={halaman === totalHalaman}
          aria-label="Halaman berikutnya"
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-neutral-50 disabled:text-neutral-300"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Pagination;
