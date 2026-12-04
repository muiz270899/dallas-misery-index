import { useState } from 'react';
import type { CowboysSeason, CowboysSummary } from '../types';

interface Props {
  seasons: CowboysSeason[];
  totalPain: number;
  teams: CowboysSummary[];
}

const ROUND_LABEL: Record<string, string> = {
  REG: 'Regular Season',
  WC: 'Wild Card Playoff',
  DIV: 'Divisional Playoff',
  CON: 'Conference Championship',
  SB: 'Super Bowl',
};

export default function SeasonSufferingChart({ seasons, totalPain, teams }: Props) {
  const defaultSeason = seasons.reduce((best, cur) => (cur.pain > best.pain ? cur : best), seasons[0]);
  const [selectedYear, setSelectedYear] = useState<number>(defaultSeason.season);

  const active = seasons.find((s) => s.season === selectedYear) ?? defaultSeason;
  const maxPain = Math.max(...seasons.map((s) => s.pain), 600);
  const yCeiling = Math.ceil(maxPain / 100) * 100;

  const teamNameMap = Object.fromEntries(teams.map((t) => [t.abbr, t.name]));

  const width = 720;
  const height = 310;
  const pad = { top: 26, right: 16, bottom: 44, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const barStep = plotW / seasons.length;
  const barW = Math.max(12, barStep - 6);

  const yTicks = [0, 200, 400, 600];

  return (
    <section id="seasons" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-8">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            02. Annual Suffering Ledger (2000–2025)
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
            Twenty-Six Years, Quantified Season by Season
          </h2>
        </div>
        <p className="text-sm text-[#9CA3AF] max-w-md leading-relaxed">
          All 26 season totals sum identically to the{' '}
          <span className="font-mono-tabular text-[#F3F0EA] font-semibold">
            {totalPain.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </span>{' '}
          headline index. Crimson bars mark 10+ win seasons that ended in playoff exits. Tap any season bar to inspect.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8 min-w-0 bg-[#131519] border border-white/10 rounded-lg p-4 md:p-6">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Dallas Cowboys Suffering Index by Season from 2000 to 2025"
          >
            {yTicks.map((tick) => {
              const y = pad.top + plotH - (tick / yCeiling) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.08)"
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

            {seasons.map((s, idx) => {
              const x = pad.left + idx * barStep + (barStep - barW) / 2;
              const h = (s.pain / yCeiling) * plotH;
              const y = pad.top + plotH - h;
              const isSelected = s.season === active.season;
              const isPlayoffHeartbreak = s.wins >= 10 && s.po_losses > 0;
              const fill = isPlayoffHeartbreak
                ? isSelected
                  ? '#EF4444'
                  : '#DC2626'
                : isSelected
                  ? '#F3F0EA'
                  : '#4B5563';

              return (
                <g
                  key={s.season}
                  className="cursor-pointer"
                  onClick={() => setSelectedYear(s.season)}
                  onMouseEnter={() => setSelectedYear(s.season)}
                >
                  <rect
                    x={pad.left + idx * barStep}
                    y={pad.top}
                    width={barStep}
                    height={plotH}
                    fill="transparent"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.max(2, h)}
                    rx={2}
                    fill={fill}
                    opacity={isSelected ? 1 : 0.85}
                  />
                  {isSelected && (
                    <text
                      x={x + barW / 2}
                      y={y - 7}
                      textAnchor="middle"
                      fill="#F3F0EA"
                      fontSize="12"
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      {s.pain.toFixed(0)}
                    </text>
                  )}
                  {(idx % 2 === 0 || isSelected) && (
                    <text
                      x={x + barW / 2}
                      y={pad.top + plotH + 22}
                      textAnchor="middle"
                      fill={isSelected ? '#F3F0EA' : '#9CA3AF'}
                      fontSize="11.5"
                      fontWeight={isSelected ? '700' : '400'}
                      className="font-mono-tabular"
                    >
                      {`'${String(s.season).slice(2)}`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#9CA3AF]">
            <span className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-xs bg-[#DC2626]" />
              <span>10+ win season ending in playoff exit</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-xs bg-[#4B5563]" />
              <span>Standard / non-10-win season</span>
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 min-w-0 bg-[#131519] border border-white/10 rounded-lg p-5 md:p-6">
          <div className="flex items-baseline justify-between border-b border-white/10 pb-4 mb-5">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF]">
                Season Dispatch
              </p>
              <h3 className="font-display text-3xl font-bold text-[#F3F0EA] mt-1 font-mono-tabular">
                {active.season}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#9CA3AF]">Season Pain</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#EF4444]">
                {active.pain.toFixed(1)}
              </p>
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <dt className="text-[#9CA3AF]">Regular Season Record</dt>
              <dd className="font-mono-tabular font-semibold text-[#F3F0EA]">
                {active.wins - (active.ties ?? 0) / 2}–{active.losses}
                {active.ties > 0 ? `–${active.ties}` : ''}
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <dt className="text-[#9CA3AF]">Spread-Implied Wins</dt>
              <dd className="font-mono-tabular text-[#F3F0EA]">{active.implied_wins.toFixed(1)}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <dt className="text-[#9CA3AF]">Expectations Gap</dt>
              <dd
                className={`font-mono-tabular font-medium ${
                  active.expectations_gap < 0 ? 'text-[#EF4444]' : 'text-[#F3F0EA]'
                }`}
              >
                {active.expectations_gap >= 0 ? `+${active.expectations_gap.toFixed(1)}` : active.expectations_gap.toFixed(1)} wins
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <dt className="text-[#9CA3AF]">Postseason Outcome</dt>
              <dd className="font-medium text-[#F3F0EA]">{active.po_result}</dd>
            </div>
          </dl>

          {active.top_loss && (
            <div className="mt-5 pt-4 border-t border-white/10">
              <p className="text-xs uppercase tracking-wider text-[#9CA3AF] mb-1.5">
                Worst Single Loss of {active.season}
              </p>
              <p className="text-sm font-semibold text-[#F3F0EA]">
                vs {teamNameMap[active.top_loss.opp] ?? active.top_loss.opp} ({active.top_loss.score}) · {ROUND_LABEL[active.top_loss.game_type] ?? active.top_loss.game_type}
              </p>
              <p className="text-xs text-[#9CA3AF] font-mono-tabular mt-1">
                {active.top_loss.gameday} · Peak Win Probability {(active.top_loss.peak_wp * 100).toFixed(1)}% · Pain {active.top_loss.pain.toFixed(1)}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
