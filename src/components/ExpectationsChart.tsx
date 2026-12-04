import { useState } from 'react';
import type { CowboysSeason, CowboysSummary } from '../types';

interface Props {
  seasons: CowboysSeason[];
  summary: CowboysSummary;
}

export default function ExpectationsChart({ seasons, summary }: Props) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const width = 720;
  const height = 300;
  const pad = { top: 24, right: 20, bottom: 42, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxW = 15;
  const xStep = plotW / (seasons.length - 1);
  const toX = (idx: number) => pad.left + idx * xStep;
  const toY = (w: number) => pad.top + (1 - w / maxW) * plotH;

  const impPath = seasons
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(s.implied_wins).toFixed(1)}`)
    .join(' ');
  const actPath = seasons
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(s.wins).toFixed(1)}`)
    .join(' ');

  const active = hoveredYear !== null ? seasons.find((s) => s.season === hoveredYear) : null;
  const tenWinSeasons = seasons.filter((s) => s.wins >= 10);

  return (
    <section id="expectations" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            04. Expectations vs. Reality
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
            The False-Hope Engine: Winning Just Enough to Hurt
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-4 sm:gap-8 text-sm">
          <div>
            <p className="text-xs text-[#9CA3AF]">Implied Wins</p>
            <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F0EA]">
              {summary.reg_implied_wins.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Actual Wins</p>
            <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F0EA]">
              {summary.reg_wins.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Net Gap</p>
            <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#EF4444]">
              {summary.expectations_gap >= 0 ? `+${summary.expectations_gap.toFixed(1)}` : summary.expectations_gap.toFixed(1)}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full min-w-0 bg-[#131519] border border-white/10 rounded-lg p-4 md:p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#9CA3AF]">
            <span className="flex items-center gap-2">
              <span className="inline-block w-5 h-0.5 bg-[#F3F0EA]" />
              <span>Actual Regular-Season Wins</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-5 border-t-2 border-dashed border-[#9CA3AF]" />
              <span>Spread-Implied Expected Wins</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
              <span>10+ win season without NFC Championship</span>
            </span>
          </div>
          {active && (
            <div className="font-mono-tabular text-[#F3F0EA]">
              {active.season}: {active.wins} actual vs {active.implied_wins.toFixed(1)} implied (
              <span className={active.expectations_gap < 0 ? 'text-[#EF4444]' : 'text-[#F3F0EA]'}>
                {active.expectations_gap >= 0 ? `+${active.expectations_gap.toFixed(1)}` : active.expectations_gap.toFixed(1)}
              </span>
              ) · {active.po_result}
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Dallas Cowboys spread-implied expected wins versus actual wins from 2000 to 2025"
          onMouseLeave={() => setHoveredYear(null)}
        >
          {[0, 3, 6, 9, 12, 15].map((tick) => {
            const y = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke={tick === 10 ? 'rgba(220,38,38,0.25)' : 'rgba(255,255,255,0.08)'}
                  strokeDasharray={tick === 0 ? undefined : '3 4'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9CA3AF"
                  fontSize="12"
                  className="font-mono-tabular"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {seasons.map((s, i) => {
            const x = toX(i);
            const yAct = toY(s.wins);
            const yImp = toY(s.implied_wins);
            const underperformed = s.wins < s.implied_wins;
            return (
              <line
                key={`gap-${s.season}`}
                x1={x}
                x2={x}
                y1={yAct}
                y2={yImp}
                stroke={underperformed ? 'rgba(220,38,38,0.55)' : 'rgba(243,240,234,0.28)'}
                strokeWidth="3"
              />
            );
          })}

          <path
            d={impPath}
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <path d={actPath} fill="none" stroke="#F3F0EA" strokeWidth="2.4" strokeLinejoin="round" />

          {seasons.map((s, i) => {
            const x = toX(i);
            const y = toY(s.wins);
            const isTenWin = s.wins >= 10;
            const isHovered = hoveredYear === s.season;
            return (
              <g
                key={s.season}
                onMouseEnter={() => setHoveredYear(s.season)}
                onClick={() => setHoveredYear(s.season)}
                className="cursor-pointer"
              >
                <rect x={x - xStep / 2} y={pad.top} width={xStep} height={plotH} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 6.5 : isTenWin ? 5 : 3.5}
                  fill={isTenWin ? '#DC2626' : '#F3F0EA'}
                  stroke="#0B0C0E"
                  strokeWidth="1.5"
                />
                {(i % 2 === 0 || isHovered) && (
                  <text
                    x={x}
                    y={pad.top + plotH + 22}
                    textAnchor="middle"
                    fill={isHovered ? '#F3F0EA' : '#9CA3AF'}
                    fontSize="11.5"
                    className="font-mono-tabular"
                  >
                    {`'${String(s.season).slice(2)}`}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div>
        <h3 className="font-display text-xl font-semibold text-[#F3F0EA] mb-4">
          All {tenWinSeasons.length} Ten-Win Seasons — Every Single One Ended Before Championship Sunday
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {tenWinSeasons.map((s) => (
            <div key={s.season} className="bg-[#131519] border border-white/10 rounded-md p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono-tabular text-sm font-bold text-[#F3F0EA]">
                  {s.season} · {s.wins}–{s.losses}
                </p>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {s.implied_wins.toFixed(1)} implied wins · Exited in {s.po_result}
                </p>
              </div>
              <div className="text-right font-mono-tabular shrink-0">
                <p className="text-xs text-[#9CA3AF]">Pain</p>
                <p className="text-sm font-bold text-[#EF4444]">{s.pain.toFixed(1)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
