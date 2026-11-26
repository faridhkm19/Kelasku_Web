import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import classicTheme from '@fullcalendar/react/themes/classic';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import '../../../styles/fullcalendar-theme.css';

// eslint-disable-next-line react/prop-types
function KalenderTugasMateri({ kalender }) {
  const calendarRef = useRef(null);
  const [labelBulan, setLabelBulan] = useState('');

  const events = (kalender ?? []).map((item, i) => ({
    id: `${item.tipe}-${item.matkulId}-${i}`,
    title: item.judul,
    date: item.tanggal,
    className: item.tipe === 'TUGAS' ? 'fc-event-tugas' : 'fc-event-materi',
  }));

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
        plugins={[dayGridPlugin, classicTheme]}
        initialView="dayGridMonth"
        headerToolbar={false}
        height="auto"
        eventDisplay="block"
        displayEventTime={false}
        events={events}
        datesSet={perbaruiLabel}
      />
    </div>
  );
}

export default KalenderTugasMateri;
