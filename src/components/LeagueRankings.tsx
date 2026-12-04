import { useMemo, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import type { CowboysSummary } from '../types';

interface Props {
  teams: CowboysSummary[];
}

type SortKey =
  | 'total_pain'
  | 'avg_pain_per_loss'
  | 'ten_win_no_ccg'
  | 'collapses_90'
  | 'po_one_score_losses'
  | 'expectations_gap';

const LABEL_OFFSETS: Record<string, { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> = {
  DET: { dx: 0, dy: -11, anchor: 'middle' },
  SF: { dx: 10, dy: -8, anchor: 'start' },
  CLE: { dx: 0, dy: -11, anchor: 'middle' },
  LAC: { dx: 10, dy: 4, anchor: 'start' },
  PHI: { dx: 11, dy: 4, anchor: 'start' },
  KC: { dx: 10, dy: -6, anchor: 'start' },
  DAL: { dx: -11, dy: -8, anchor: 'end' },
  NE: { dx: -10, dy: -8, anchor: 'end' },
  PIT: { dx: 10, dy: 4, anchor: 'start' },
};

export default function LeagueRankings({ teams }: Props) {
  const [sortBy, setSortBy] = useState<SortKey>('total_pain');
  const [confFilter, setConfFilter] = useState<'ALL' | 'NFC' | 'AFC'>('ALL');
  const [hoveredTeam, setHoveredTeam] = useState<string>('DAL');

  const sorted = useMemo(() => {
    const filtered = teams.filter((t) => confFilter === 'ALL' || t.conf === confFilter);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'expectations_gap') return a.expectations_gap - b.expectations_gap;
      return b[sortBy] - a[sortBy];
    });
  }, [teams, sortBy, confFilter]);

  const width = 720;
  const height = 340;
  const pad = { top: 28, right: 32, bottom: 48, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minAvg = 34;
  const maxAvg = 54.5;
  const minTotal = 6800;
  const maxTotal = 11100;

  const toX = (avg: number) => pad.left + ((avg - minAvg) / (maxAvg - minAvg)) * plotW;
  const toY = (tot: number) => pad.top + (1 - (tot - minTotal) / (maxTotal - minTotal)) * plotH;

  const activeTeam = teams.find((t) => t.abbr === hoveredTeam) ?? teams.find((t) => t.abbr === 'DAL')!;

  return (
    <section id="rankings" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-8">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            05. All 32 NFL Franchises Ranked
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
            How Dallas Suffers Relative to the Entire League
          </h2>
        </div>
        <p className="text-sm text-[#9CA3AF] max-w-md leading-relaxed">
          Cleveland and Detroit accumulate more total pain from sheer loss volume. Dallas ranks{' '}
          <span className="font-mono-tabular text-[#F3F0EA] font-semibold">#9 in average pain per loss (43.9)</span> and{' '}
          <span className="font-mono-tabular text-[#EF4444] font-semibold">leads the NFL in 10-win seasons (9) without a Conference Championship among teams with zero title-game appearances since 2000</span>.
        </p>
      </div>

      {/* Scatter quadrant chart */}
      <div className="w-full min-w-0 bg-[#131519] border border-white/10 rounded-lg p-4 md:p-6 mb-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10 text-xs">
          <div className="font-mono-tabular text-[#F3F0EA] leading-relaxed">
            <span className="text-[#EF4444] font-bold">{activeTeam.name}</span> · Total Suffering{' '}
            <span className="font-semibold">{activeTeam.total_pain.toFixed(1)}</span> (#{activeTeam.pain_rank}) · Average Pain Per Loss{' '}
            <span className="font-semibold">{activeTeam.avg_pain_per_loss.toFixed(1)}</span> (#{activeTeam.avg_pain_rank}) · 10-Win Seasons Without Title Game:{' '}
            <span className="font-semibold">{activeTeam.ten_win_no_ccg}</span>
          </div>
          <span className="text-[#9CA3AF] shrink-0">Circle size = 10-win seasons without Conference Championship</span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="32-team scatter plot of Average Pain Per Loss versus Total Suffering Index"
        >
          {[7000, 8000, 9000, 10000, 11000].map((v) => {
            const y = toY(v);
            return (
              <g key={v}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="3 4"
                />
                <text x={pad.left - 10} y={y + 4} textAnchor="end" fill="#9CA3AF" fontSize="12" className="font-mono-tabular">
                  {v.toLocaleString()}
                </text>
              </g>
            );
          })}

          {[36, 40, 44, 48, 52].map((v) => {
            const x = toX(v);
            return (
              <g key={v}>
                <line
                  x1={x}
                  x2={x}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="3 4"
                />
                <text x={x} y={pad.top + plotH + 20} textAnchor="middle" fill="#9CA3AF" fontSize="12" className="font-mono-tabular">
                  {v}
                </text>
              </g>
            );
          })}

          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            fill="#9CA3AF"
            fontSize="12"
          >
            Average Pain Per Loss
          </text>

          {(() => {
            const dal = teams.find((t) => t.abbr === 'DAL')!;
            return (
              <g opacity="0.4">
                <line x1={toX(dal.avg_pain_per_loss)} x2={toX(dal.avg_pain_per_loss)} y1={pad.top} y2={pad.top + plotH} stroke="#DC2626" strokeDasharray="4 4" />
                <line x1={pad.left} x2={width - pad.right} y1={toY(dal.total_pain)} y2={toY(dal.total_pain)} stroke="#DC2626" strokeDasharray="4 4" />
              </g>
            );
          })()}

          {teams.map((t) => {
            const x = toX(t.avg_pain_per_loss);
            const y = toY(t.total_pain);
            const isDal = t.abbr === 'DAL';
            const isSelected = t.abbr === hoveredTeam;
            const r = 4.5 + t.ten_win_no_ccg * 0.65;
            const offset = LABEL_OFFSETS[t.abbr];
            const showLabel = isDal || isSelected || Boolean(offset);
            const dx = offset?.dx ?? 0;
            const dy = offset?.dy ?? -r - 6;
            const anchor = offset?.anchor ?? 'middle';
            return (
              <g
                key={t.abbr}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredTeam(t.abbr)}
                onClick={() => setHoveredTeam(t.abbr)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={isDal ? '#DC2626' : t.sb_wins_00_25 > 0 ? '#4B5563' : '#9CA3AF'}
                  fillOpacity={isDal ? 0.95 : 0.68}
                  stroke={isDal || isSelected ? '#F3F0EA' : 'rgba(255,255,255,0.25)'}
                  strokeWidth={isDal || isSelected ? 2 : 1}
                />
                {showLabel && (
                  <text
                    x={x + dx}
                    y={y + dy}
                    textAnchor={anchor}
                    fill={isDal ? '#EF4444' : '#E5E7EB'}
                    fontSize={isDal ? '13' : '11.5'}
                    fontWeight={isDal ? '700' : '500'}
                    className="font-mono-tabular pointer-events-none"
                  >
                    {t.abbr}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#131519] border border-white/10 rounded-lg w-fit max-w-full">
          {([
            ['ALL', 'All 32 Franchises'],
            ['NFC', 'National Football Conference'],
            ['AFC', 'American Football Conference'],
          ] as const).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => setConfFilter(code)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                confFilter === code ? 'bg-[#DC2626] text-white' : 'text-[#9CA3AF] hover:text-[#F3F0EA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#9CA3AF] flex items-center gap-1 mr-1">
            <ArrowDownUp className="w-3.5 h-3.5" />
            <span>Sort by:</span>
          </span>
          {(
            [
              ['total_pain', 'Total Suffering'],
              ['avg_pain_per_loss', 'Average Pain Per Loss'],
              ['ten_win_no_ccg', '10-Win Without Title Game'],
              ['collapses_90', '90%+ Win Prob. Losses'],
              ['po_one_score_losses', 'One-Score Playoff Losses'],
              ['expectations_gap', 'Worst Expectations Gap'],
            ] as [SortKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortBy(key)}
              className={`px-2.5 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sortBy === key
                  ? 'bg-[#1A1D23] border-[#DC2626] text-[#F3F0EA]'
                  : 'border-white/10 text-[#9CA3AF] hover:text-[#F3F0EA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full min-w-0 bg-[#131519] border border-white/10 rounded-lg overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="h-11 border-b border-white/15 bg-[#171A20] text-[11px] font-mono-tabular uppercase tracking-wider text-[#9CA3AF] divide-x divide-white/[0.06]">
                <th className="py-3 px-4 whitespace-nowrap text-right w-14">Rank</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Franchise</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Division</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Total Suffering</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Average Per Loss</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Total Losses</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">90%+ Collapses</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">One-Score Playoff Losses</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">10-Win Without Title Game</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Wins vs. Implied</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Super Bowl Wins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] text-xs sm:text-sm font-mono-tabular">
              {sorted.map((t, idx) => {
                const isDal = t.abbr === 'DAL';
                return (
                  <tr
                    key={t.abbr}
                    className={`h-11 transition-colors divide-x divide-white/[0.06] ${
                      isDal
                        ? 'bg-[#DC2626]/18 text-[#F3F0EA] font-semibold'
                        : 'odd:bg-transparent even:bg-white/[0.02] hover:bg-white/[0.05] text-[#D1D5DB]'
                    }`}
                  >
                    <td className="py-2.5 px-4 text-[#9CA3AF] text-right align-middle whitespace-nowrap">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-sans align-middle whitespace-nowrap">
                      <span className={isDal ? 'text-[#EF4444] font-bold' : 'text-[#F3F0EA] font-medium'}>
                        {t.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans text-xs text-[#9CA3AF] align-middle whitespace-nowrap">
                      {t.div}
                    </td>
                    <td className={`py-2.5 px-4 text-right align-middle whitespace-nowrap ${isDal ? 'text-[#EF4444]' : 'text-[#F3F0EA]'}`}>
                      {t.total_pain.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                    </td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.avg_pain_per_loss.toFixed(1)}</td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.losses}</td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.collapses_90}</td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.po_one_score_losses}</td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.ten_win_no_ccg}</td>
                    <td className={`py-2.5 px-4 text-right align-middle whitespace-nowrap ${t.expectations_gap < 0 ? 'text-[#EF4444]' : 'text-[#9CA3AF]'}`}>
                      {t.expectations_gap >= 0 ? `+${t.expectations_gap.toFixed(1)}` : t.expectations_gap.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right align-middle whitespace-nowrap">{t.sb_wins_00_25}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-3.5 border-t border-white/10 text-xs text-[#9CA3AF] leading-relaxed">
          All 32 active NFL franchises (2000–2025; Houston Texans from 2002 expansion) · Swipe horizontally on narrow screens to view all columns
        </div>
      </div>
    </section>
  );
}
