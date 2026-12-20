import { formatRupiah } from '../../lib/numerasi/generator';
import type { NumerasiVisual } from '../../lib/numerasi/types';

function billStyle(val: number): { bg: string; border: string; text: string; isCoin: boolean } {
  if (val <= 1000 && val === 500) {
    return { bg: 'bg-brand-yellow/35', border: 'border-brand-orange', text: 'text-ink', isCoin: true };
  }
  if (val === 1000) return { bg: 'bg-brand-yellow/25', border: 'border-brand-yellow', text: 'text-ink', isCoin: false };
  if (val === 2000) return { bg: 'bg-cream-dark', border: 'border-ink/30', text: 'text-ink', isCoin: false };
  if (val === 5000) return { bg: 'bg-brand-orange/20', border: 'border-brand-orange', text: 'text-ink', isCoin: false };
  if (val === 10000) return { bg: 'bg-brand-purple/20', border: 'border-brand-purple', text: 'text-brand-purple-dark', isCoin: false };
  if (val === 20000) return { bg: 'bg-brand-green/20', border: 'border-brand-green', text: 'text-brand-green-dark', isCoin: false };
  if (val === 50000) return { bg: 'bg-brand-blue/20', border: 'border-brand-blue', text: 'text-brand-blue-dark', isCoin: false };
  return { bg: 'bg-brand-orange/25', border: 'border-brand-orange', text: 'text-ink', isCoin: false };
}

export function NumerasiVisualCard({ visual }: { visual: NumerasiVisual }) {
  if (visual.type === 'counters') {
    const renderDots = (n: number, fill: string) => (
      <div className="flex max-w-[220px] flex-wrap justify-center gap-2 rounded-2xl border-2 border-ink/10 bg-white p-3.5">
        {Array.from({ length: n }).map((_, i) => (
          <span
            key={i}
            className={`inline-block h-6 w-6 rounded-full border-2 border-ink/15 ${fill}`}
            aria-hidden="true"
          />
        ))}
      </div>
    );

    return (
      <div className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-brand-blue/20 bg-cream p-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {renderDots(visual.count, 'bg-brand-purple')}
          {visual.secondCount !== undefined ? (
            <>
              <span className="font-display text-2xl font-extrabold text-ink">
                {visual.operator ?? '+'}
              </span>
              {renderDots(visual.secondCount, 'bg-brand-green')}
            </>
          ) : null}
        </div>
        {visual.label ? (
          <p className="text-xs font-bold text-ink-muted">{visual.label}</p>
        ) : null}
      </div>
    );
  }

  if (visual.type === 'compare') {
    return (
      <div className="w-full rounded-2xl border-2 border-brand-blue/20 bg-cream p-4">
        <div className="grid grid-cols-2 items-end gap-4">
          {[
            { label: visual.leftLabel, value: visual.leftValue, color: '#835DFF' },
            { label: visual.rightLabel, value: visual.rightValue, color: '#2F88FF' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-2 rounded-xl bg-white p-3">
              {visual.mode === 'length' ? (
                <svg viewBox="0 0 120 36" className="h-10 w-full" aria-hidden="true">
                  <rect x="8" y="10" width={Math.max(20, item.value)} height="16" rx="8" fill={item.color} />
                </svg>
              ) : visual.mode === 'height' ? (
                <svg viewBox="0 0 80 100" className="h-24 w-20" aria-hidden="true">
                  <rect
                    x="22"
                    y={96 - Math.max(24, item.value)}
                    width="36"
                    height={Math.max(24, item.value)}
                    rx="6"
                    fill={item.color}
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 100 100" className="h-24 w-24" aria-hidden="true">
                  <circle cx="50" cy="50" r={Math.max(14, Math.round(item.value * 0.48))} fill={item.color} />
                </svg>
              )}
              <span className="font-display text-sm font-extrabold text-ink">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'rupiah') {
    return (
      <div className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-brand-green/30 bg-cream p-4">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {visual.denominations.map((val, idx) => {
            const st = billStyle(val);
            return st.isCoin ? (
              <div
                key={`${val}-${idx}`}
                className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 font-display shadow-xs ${st.bg} ${st.border} ${st.text}`}
              >
                <span className="text-[10px] font-bold">KOIN</span>
                <span className="text-sm font-extrabold">{formatRupiah(val)}</span>
              </div>
            ) : (
              <div
                key={`${val}-${idx}`}
                className={`flex min-w-[136px] flex-col items-center justify-between rounded-xl border-2 px-4 py-3 font-display shadow-xs ${st.bg} ${st.border} ${st.text}`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Bank Indonesia
                </span>
                <span className="mt-1 text-lg font-extrabold">{formatRupiah(val)}</span>
              </div>
            );
          })}
        </div>
        {visual.caption ? (
          <p className="text-xs font-bold text-ink-muted">{visual.caption}</p>
        ) : null}
      </div>
    );
  }

  if (visual.type === 'clock') {
    const minuteAngle = visual.minutes * 6;
    const hourAngle = ((visual.hours % 12) + visual.minutes / 60) * 30;
    return (
      <div className="flex flex-col items-center rounded-2xl border-2 border-brand-blue/25 bg-cream p-4">
        <svg viewBox="0 0 160 160" className="h-40 w-40" role="img" aria-label="Jam analog">
          <circle cx="80" cy="80" r="72" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="5" />
          {Array.from({ length: 12 }).map((_, i) => {
            const num = i + 1;
            const rad = ((num * 30 - 90) * Math.PI) / 180;
            const x = 80 + Math.cos(rad) * 55;
            const y = 80 + Math.sin(rad) * 55;
            return (
              <text
                key={num}
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="#1E1B4B"
              >
                {num}
              </text>
            );
          })}
          <line
            x1="80"
            y1="80"
            x2={80 + Math.cos(((hourAngle - 90) * Math.PI) / 180) * 34}
            y2={80 + Math.sin(((hourAngle - 90) * Math.PI) / 180) * 34}
            stroke="#1E1B4B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="80"
            y1="80"
            x2={80 + Math.cos(((minuteAngle - 90) * Math.PI) / 180) * 50}
            y2={80 + Math.sin(((minuteAngle - 90) * Math.PI) / 180) * 50}
            stroke="#2F88FF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="80" cy="80" r="5" fill="#835DFF" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'geometry') {
    const dim = visual.dimensions;
    return (
      <div className="flex flex-col items-center rounded-2xl border-2 border-brand-purple/20 bg-cream p-4">
        <svg viewBox="0 0 220 150" className="h-36 w-56" role="img" aria-label={`Bangun ${visual.shape}`}>
          {visual.shape === 'persegi' ? (
            <>
              <rect x="65" y="25" width="90" height="90" fill="#835DFF" fillOpacity="0.2" stroke="#835DFF" strokeWidth="4" rx="4" />
              {dim ? (
                <text x="110" y="136" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E1B4B">
                  sisi = {dim.a} {dim.unit}
                </text>
              ) : null}
            </>
          ) : null}
          {visual.shape === 'persegi_panjang' ? (
            <>
              <rect x="35" y="32" width="150" height="78" fill="#2F88FF" fillOpacity="0.2" stroke="#2F88FF" strokeWidth="4" rx="4" />
              {dim ? (
                <>
                  <text x="110" y="130" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E1B4B">
                    p = {dim.a} {dim.unit}
                  </text>
                  <text x="198" y="75" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1E1B4B">
                    l={dim.b}
                  </text>
                </>
              ) : null}
            </>
          ) : null}
          {visual.shape === 'segitiga' ? (
            <polygon points="110,20 40,125 180,125" fill="#FF7A2F" fillOpacity="0.2" stroke="#FF7A2F" strokeWidth="4" />
          ) : null}
          {visual.shape === 'lingkaran' ? (
            <circle cx="110" cy="75" r="52" fill="#22C55E" fillOpacity="0.2" stroke="#22C55E" strokeWidth="4" />
          ) : null}
          {visual.shape === 'bola' ? (
            <>
              <circle cx="110" cy="75" r="50" fill="#2F88FF" fillOpacity="0.25" stroke="#2F88FF" strokeWidth="4" />
              <ellipse cx="110" cy="75" rx="50" ry="16" fill="none" stroke="#2F88FF" strokeWidth="2.5" strokeDasharray="5 4" />
              <circle cx="92" cy="56" r="10" fill="#FFFFFF" fillOpacity="0.65" />
            </>
          ) : null}
          {visual.shape === 'kubus' ? (
            <>
              <rect x="62" y="45" width="72" height="72" fill="#835DFF" fillOpacity="0.22" stroke="#835DFF" strokeWidth="3.5" />
              <polygon points="62,45 88,24 160,24 134,45" fill="#835DFF" fillOpacity="0.35" stroke="#835DFF" strokeWidth="3.5" />
              <polygon points="134,45 160,24 160,96 134,117" fill="#835DFF" fillOpacity="0.14" stroke="#835DFF" strokeWidth="3.5" />
            </>
          ) : null}
          {visual.shape === 'balok' ? (
            <>
              <rect x="35" y="54" width="122" height="62" fill="#FF7A2F" fillOpacity="0.22" stroke="#FF7A2F" strokeWidth="3.5" />
              <polygon points="35,54 64,32 186,32 157,54" fill="#FF7A2F" fillOpacity="0.35" stroke="#FF7A2F" strokeWidth="3.5" />
              <polygon points="157,54 186,32 186,94 157,116" fill="#FF7A2F" fillOpacity="0.14" stroke="#FF7A2F" strokeWidth="3.5" />
            </>
          ) : null}
          {visual.shape === 'tabung' ? (
            <>
              <rect x="68" y="34" width="84" height="82" fill="#22C55E" fillOpacity="0.18" stroke="none" />
              <line x1="68" y1="34" x2="68" y2="116" stroke="#22C55E" strokeWidth="3.5" />
              <line x1="152" y1="34" x2="152" y2="116" stroke="#22C55E" strokeWidth="3.5" />
              <ellipse cx="110" cy="34" rx="42" ry="13" fill="#22C55E" fillOpacity="0.32" stroke="#22C55E" strokeWidth="3.5" />
              <ellipse cx="110" cy="116" rx="42" ry="13" fill="#22C55E" fillOpacity="0.22" stroke="#22C55E" strokeWidth="3.5" />
            </>
          ) : null}
          {visual.shape === 'kerucut' ? (
            <>
              <polygon points="110,18 65,115 155,115" fill="#FACC15" fillOpacity="0.25" stroke="#D97706" strokeWidth="3.5" />
              <ellipse cx="110" cy="115" rx="45" ry="13" fill="#FACC15" fillOpacity="0.4" stroke="#D97706" strokeWidth="3.5" />
            </>
          ) : null}
        </svg>
      </div>
    );
  }

  if (visual.type === 'fraction') {
    const renderBar = (num: number, den: number, fillClass: string) => (
      <div className="flex flex-col items-center gap-1">
        <div className="flex overflow-hidden rounded-xl border-2 border-ink/20 bg-white">
          {Array.from({ length: den }).map((_, i) => (
            <div
              key={i}
              className={`h-10 w-8 border-r border-ink/15 last:border-r-0 ${
                i < num ? fillClass : 'bg-cream'
              }`}
            />
          ))}
        </div>
        <span className="font-display text-sm font-extrabold text-ink">
          {num}/{den}
        </span>
      </div>
    );

    return (
      <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-2xl border-2 border-brand-purple/20 bg-cream p-4">
        {renderBar(visual.numerator, visual.denominator, 'bg-brand-purple')}
        {visual.secondNumerator !== undefined ? (
          <>
            <span className="font-display text-2xl font-extrabold text-ink">
              {visual.operator ?? '+'}
            </span>
            {renderBar(visual.secondNumerator, visual.denominator, 'bg-brand-green')}
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border-2 border-brand-blue/25 bg-white">
      <div className="bg-brand-blue/10 px-4 py-2.5 text-center font-display text-sm font-extrabold text-brand-blue-dark">
        {visual.title}
      </div>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink/10 bg-cream text-xs font-extrabold uppercase text-ink-muted">
            <th className="px-4 py-2">{visual.headers[0]}</th>
            <th className="px-4 py-2 text-right">{visual.headers[1]}</th>
          </tr>
        </thead>
        <tbody>
          {visual.rows.map(([col1, col2], i) => (
            <tr key={i} className="border-b border-ink/10 last:border-b-0">
              <td className="px-4 py-2.5 font-bold text-ink">{col1}</td>
              <td className="px-4 py-2.5 text-right font-display font-extrabold text-ink">{col2}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
