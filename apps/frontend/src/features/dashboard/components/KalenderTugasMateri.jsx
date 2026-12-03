import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicTheme from '@fullcalendar/react/themes/classic';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import { Calendar, ChevronLeft, ChevronRight, ClipboardList, Eye } from 'lucide-react';
import { formatTanggalLengkap, keTanggalWib } from '../../../utils/format';
import { renderEventKalender } from '../../../utils/kalenderEvent';
import '../../../styles/fullcalendar-theme.css';

// eslint-disable-next-line react/prop-types
function KalenderTugasMateri({ kalender }) {
  const calendarRef = useRef(null);
  const [labelBulan, setLabelBulan] = useState('');
  const [tanggalDipilih, setTanggalDipilih] = useState(null);

  const daftarKalender = kalender ?? [];

  const kumpulanTanggalItem = new Set(
    daftarKalender.map((item) => keTanggalWib(item.tanggal)),
  );

  const events = daftarKalender.map((item, i) => {
    const tanggalWib = keTanggalWib(item.tanggal);
    return {
      id: `${item.tipe}-${item.matkulId}-${i}`,
      title: item.judul,
      date: tanggalWib,
      allDay: true,
      className: item.tipe === 'TUGAS' ? 'fc-event-tugas' : 'fc-event-materi',
      extendedProps: {
        tanggalKunci: tanggalWib,
      },
    };
  });

  const itemTanggalTerpilih = tanggalDipilih
    ? daftarKalender.filter((item) => keTanggalWib(item.tanggal) === tanggalDipilih)
    : [];

  function pilihTanggal(kunci) {
    if (!kumpulanTanggalItem.has(kunci)) {
      setTanggalDipilih(null);
      return;
    }
    setTanggalDipilih((sebelum) => (sebelum === kunci ? null : kunci));
  }

  function perbaruiLabel(info) {
    const judulView = info?.view?.title ?? calendarRef.current?.getApi()?.view?.title;
    if (judulView) setLabelBulan(judulView);
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-100 text-primary-700">
            <Calendar size={16} />
          </span>
          <h2 className="text-base font-semibold text-neutral-900 md:text-lg">
            Kalender Tugas & Materi
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Bulan sebelumnya"
            onClick={() => {
              calendarRef.current.getApi().prev();
              perbaruiLabel();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="w-28 text-center text-sm font-medium text-neutral-700">
            {labelBulan}
          </span>
          <button
            type="button"
            aria-label="Bulan berikutnya"
            onClick={() => {
              calendarRef.current.getApi().next();
              perbaruiLabel();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin, classicTheme]}
        initialView="dayGridMonth"
        headerToolbar={false}
        height="auto"
        tableHeaderSticky={false}
        eventDisplay="block"
        displayEventTime={false}
        eventContent={renderEventKalender}
        events={events}
        datesSet={perbaruiLabel}
        dateClick={(info) => pilihTanggal(info.dateStr)}
        eventClick={(info) => {
          const kunci = info.event.extendedProps?.tanggalKunci;
          if (kunci) pilihTanggal(kunci);
        }}
        dayCellClass={(info) => {
          const kunci = keTanggalWib(info.date);
          if (kunci === tanggalDipilih) return 'fc-day-selected';
          if (kumpulanTanggalItem.has(kunci)) return 'fc-day-has-items';
          return undefined;
        }}
      />

      {tanggalDipilih && itemTanggalTerpilih.length > 0 && (
        <div className="mt-4 rounded-lg bg-primary-50 p-4">
          <h3 className="mb-3 border-b border-primary-100 pb-2 text-sm font-bold text-neutral-900">
            {formatTanggalLengkap(tanggalDipilih)}
          </h3>
          <ul className="space-y-2.5">
            {itemTanggalTerpilih.map((item, idx) => {
              const adalahTugas = item.tipe === 'TUGAS';
              const labelBadge = adalahTugas
                ? item.kategori === 'UJIAN'
                  ? 'Ujian'
                  : 'Tugas'
                : 'Materi';
              return (
                <li
                  key={`${item.tipe}-${item.matkulId}-${idx}`}
                  className="flex flex-col gap-3 rounded-md bg-white px-4 py-3 shadow-card sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        adalahTugas
                          ? 'bg-accent-100 text-accent-600'
                          : 'bg-primary-100 text-primary-700'
                      }`}
                    >
                      {labelBadge}
                    </span>
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {item.judul}
                    </p>
                  </div>

                  <Link
                    to={`/tugas-materi?matkul=${item.matkulId}`}
                    className={`inline-flex min-h-[36px] w-full shrink-0 items-center justify-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-semibold transition sm:w-auto sm:min-w-[130px] ${
                      adalahTugas
                        ? 'border-accent-500 bg-accent-500 text-neutral-900 hover:border-accent-600 hover:bg-accent-600'
                        : 'border-primary-500 bg-primary-500 text-white hover:border-primary-600 hover:bg-primary-600'
                    }`}
                  >
                    {adalahTugas ? <ClipboardList size={14} /> : <Eye size={14} />}
                    <span>{adalahTugas ? `Detail ${labelBadge}` : 'Lihat Materi'}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default KalenderTugasMateri;
