/* eslint-disable react/prop-types */
function DonutPelunasan({ persentase }) {
  const pct = Math.min(100, Math.max(0, persentase));

  return (
    <div className="relative h-24 w-24 shrink-0 md:h-28 md:w-28">
      <div
        className="h-24 w-24 rounded-full md:h-28 md:w-28"
        style={{
          background: `conic-gradient(#4A3EDA ${pct * 3.6}deg, #E5E7EB 0deg)`,
        }}
      />
      <div className="absolute inset-2 flex items-center justify-center rounded-full bg-white">
        <span className="text-lg font-bold text-neutral-900">{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

export default DonutPelunasan;
