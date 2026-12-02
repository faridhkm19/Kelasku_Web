export function renderEventKalender(arg) {
  return (
    <span className="block w-full truncate" title={arg.event.title}>
      {arg.event.title}
    </span>
  );
}
