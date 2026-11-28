/* eslint-disable react/prop-types */
function KartuStatistik({ icon: Icon, iconBg, iconColor, label, value }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-card md:p-6">
      <span
        className={`mb-2 flex h-9 w-9 items-center justify-center rounded-md ${iconBg} ${iconColor}`}
      >
        <Icon size={18} />
      </span>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-neutral-900 md:text-2xl">{value}</p>
    </div>
  );
}

export default KartuStatistik;
