import { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicTheme from '@fullcalendar/react/themes/classic';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { keTanggalWib } from '../../../utils/format';
import { renderEventKalender } from '../../../utils/kalenderEvent';
import '../../../styles/fullcalendar-theme.css';

// eslint-disable-next-line react/prop-types
function Kalender({ tugas, materi, tanggalDipilih, onPilihTanggal }) {
  const calendarRef = useRef(null);
  const [labelBulan, setLabelBulan] = useState('');

  const kumpulanTanggalItem = new Set([
    ...(tugas ?? []).map((t) => keTanggalWib(t.deadline)),
    ...(materi ?? []).map((m) => keTanggalWib(m.tanggal)),
  ]);

  const events = [
    ...(tugas ?? []).map((t) => {
      const tanggalWib = keTanggalWib(t.deadline);
      return {
        id: `tugas-${t.id}`,
        title: t.judul,
        date: tanggalWib,
        allDay: true,
        className: 'fc-event-tugas',
        extendedProps: {
          tanggalKunci: tanggalWib,
        },
      };
    }),
    ...(materi ?? []).map((m) => {
      const tanggalWib = keTanggalWib(m.tanggal);
      return {
        id: `materi-${m.id}`,
        title: m.judul,
        date: tanggalWib,
        allDay: true,
        className: 'fc-event-materi',
        extendedProps: {
          tanggalKunci: tanggalWib,
        },
      };
    }),
  ];

  function tanganiKlikTanggal(kunci) {
    if (!onPilihTanggal) return;
    if (!kumpulanTanggalItem.has(kunci)) {
      onPilihTanggal(null);
      return;
    }
    onPilihTanggal(tanggalDipilih === kunci ? null : kunci);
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
            Kalender Tugas &amp; Materi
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
        dateClick={(info) => tanganiKlikTanggal(info.dateStr)}
        eventClick={(info) => {
          const kunci = info.event.extendedProps?.tanggalKunci;
          if (kunci) tanganiKlikTanggal(kunci);
        }}
        dayCellClass={(info) => {
          const kunci = keTanggalWib(info.date);
          if (kunci === tanggalDipilih) return 'fc-day-selected';
          if (kumpulanTanggalItem.has(kunci)) return 'fc-day-has-items';
          return undefined;
        }}
      />
    </div>
  );
}

export default Kalender;
