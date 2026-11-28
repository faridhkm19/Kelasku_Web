/* eslint-disable react/prop-types */
import logoKelasku from '../../../assets/logo-kelasku.png';

const PALET_SEGMEN = [
  { fill: 'var(--color-primary-500)', text: '#FFFFFF' },
  { fill: 'var(--color-accent-500)', text: 'var(--color-neutral-900)' },
  { fill: 'var(--color-success-500)', text: 'var(--color-neutral-900)' },
];

function formatNamaPendek(nama) {
  if (!nama) return '';
  return nama.length > 15 ? `${nama.slice(0, 14)}…` : nama;
}

function ukuranFontSegmen(jumlah) {
  if (jumlah <= 8) return 11;
  if (jumlah <= 16) return 9.5;
  if (jumlah <= 28) return 8;
  return 7;
}

function buatPathSegmen(cx, cy, r, startDeg, endDeg) {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function RodaSpin({ berputar, peserta = [] }) {
  const daftarSegmen =
    peserta.length > 0
      ? peserta
      : Array.from({ length: 6 }, (_, idx) => ({ id: `kosong-${idx}`, nama: '' }));

  const jumlah = daftarSegmen.length;
  const sudutPerSegmen = 360 / jumlah;
  const ukuranFont = ukuranFontSegmen(jumlah);
  const cx = 180;
  const cy = 180;
  const r = 172;

  return (
    <div className="flex justify-center py-2">
      <div className="relative h-64 w-64 sm:h-72 sm:w-72">
        {/* Pointer segitiga merah di bagian atas roda */}
        <div className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[11px] border-t-[16px] border-x-transparent border-t-danger-600" />

        <div
          className={`h-full w-full rounded-full border-4 border-white shadow-modal ${
            berputar ? 'animate-spin' : ''
          }`}
        >
          <svg viewBox="0 0 360 360" className="h-full w-full rounded-full">
            {jumlah === 1 ? (
              <g>
                <circle cx={cx} cy={cy} r={r} fill={PALET_SEGMEN[0].fill} />
                {daftarSegmen[0].nama && (
                  <text
                    x={cx}
                    y={cy - r * 0.62}
                    fill={PALET_SEGMEN[0].text}
                    fontSize={12}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {formatNamaPendek(daftarSegmen[0].nama)}
                  </text>
                )}
              </g>
            ) : (
              daftarSegmen.map((item, idx) => {
                const startDeg = idx * sudutPerSegmen;
                const endDeg = (idx + 1) * sudutPerSegmen;
                const midDeg = startDeg + sudutPerSegmen / 2;
                // Hindari dua segmen bersebelahan memakai warna sama saat jumlah % 3 === 1
                const idxWarna = jumlah % 3 === 1 && idx === jumlah - 1 ? 1 : idx % 3;
                const palet = PALET_SEGMEN[idxWarna];

                return (
                  <g key={item.id ?? idx}>
                    <path
                      d={buatPathSegmen(cx, cy, r, startDeg, endDeg)}
                      fill={palet.fill}
                    />
                    {item.nama && (
                      <text
                        x={cx + r - 12}
                        y={cy}
                        fill={palet.text}
                        fontSize={ukuranFont}
                        fontWeight={600}
                        textAnchor="end"
                        dominantBaseline="central"
                        transform={`rotate(${midDeg - 90} ${cx} ${cy})`}
                      >
                        {formatNamaPendek(item.nama)}
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>

        {/* Lingkaran logo KelasKu di tengah roda (tetap diam saat roda berputar) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-primary-50 bg-white p-3 shadow-card sm:h-24 sm:w-24">
            <img
              src={logoKelasku}
              alt="Logo KelasKu"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default RodaSpin;
