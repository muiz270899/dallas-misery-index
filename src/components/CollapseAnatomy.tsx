import { useState } from 'react';
import type { AnatomyGame } from '../types';

interface Props {
  anatomy: Record<string, AnatomyGame>;
  selectedGameId: string;
  onSelectGame: (gid: string) => void;
}

const GAME_ORDER = ['2006_18_DAL_SEA', '2013_15_GB_DAL', '2014_19_DAL_GB'];

export default function CollapseAnatomy({ anatomy, selectedGameId, onSelectGame }: Props) {
  const game = anatomy[selectedGameId] ?? anatomy[GAME_ORDER[0]];
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(4);

  const plays = game.plays;
  const maxElapsed = Math.max(...plays.map((p) => p.x), 3600);
  const width = 720;
  const height = 310;
  const pad = { top: 24, right: 20, bottom: 42, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toX = (sec: number) => pad.left + (sec / maxElapsed) * plotW;
  const toY = (wp: number) => pad.top + (1 - wp) * plotH;

  const linePath = plays
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.wp).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${toX(plays[plays.length - 1].x).toFixed(1)} ${toY(0).toFixed(1)} L ${toX(plays[0].x).toFixed(1)} ${toY(0).toFixed(1)} Z`;

  const inspectedPlay =
    hoveredIdx !== null
      ? plays[hoveredIdx]
      : plays.find((p) => p.id === game.milestones[activeMilestoneIdx]?.play_id) ?? plays[plays.length - 1];

  const quarterMarks = [
    { sec: 0, label: 'Q1' },
    { sec: 900, label: 'Q2' },
    { sec: 1800, label: 'HALF' },
    { sec: 2700, label: 'Q4' },
    { sec: 3600, label: 'END' },
  ];

  return (
    <section id="anatomy" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-7">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            03. Anatomy of a Collapse
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
            Play-by-Play Autopsy of Iconic Heartbreaks
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-[#131519] border border-white/10 rounded-lg w-fit max-w-full">
          {GAME_ORDER.map((gid) => {
            const item = anatomy[gid];
            const isActive = gid === game.game_id;
            return (
              <button
                key={gid}
                type="button"
                onClick={() => {
                  onSelectGame(gid);
                  setHoveredIdx(null);
                  setActiveMilestoneIdx(4);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#DC2626] text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F0EA]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6">
        <p className="font-mono-tabular text-xs text-[#EF4444] tracking-wide mb-1.5">{game.subtitle}</p>
        <p className="text-sm md:text-base text-[#D1D5DB] max-w-3xl leading-relaxed">{game.summary}</p>
      </div>

      <div className="w-full min-w-0 bg-[#131519] border border-white/10 rounded-lg p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tabular">
            <span className="text-[#9CA3AF]">
              Q{inspectedPlay.qtr} · {inspectedPlay.t}
            </span>
            <span className="text-[#9CA3AF]">·</span>
            <span className="text-[#F3F0EA] font-semibold">DAL–OPP {inspectedPlay.s}</span>
            <span className="text-[#9CA3AF]">·</span>
            <span className="text-[#EF4444] font-bold">
              {(inspectedPlay.wp * 100).toFixed(1)}% Win Prob
            </span>
          </div>
          <p className="text-[#9CA3AF] leading-snug sm:truncate sm:max-w-md" title={inspectedPlay.d}>
            {inspectedPlay.d}
          </p>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Win probability timeline for ${game.title}`}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="collapseAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.38" />
              <stop offset="55%" stopColor="#DC2626" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke={tick === 0.5 ? 'rgba(243,240,234,0.35)' : 'rgba(255,255,255,0.07)'}
                  strokeDasharray={tick === 0.5 ? '5 4' : '2 4'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9CA3AF"
                  fontSize="12"
                  className="font-mono-tabular"
                >
                  {Math.round(tick * 100)}%
                </text>
              </g>
            );
          })}

          {quarterMarks.map((qm) => {
            const x = toX(qm.sec);
            return (
              <g key={qm.label}>
                <line
                  x1={x}
                  x2={x}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke="rgba(255,255,255,0.06)"
                />
                <text
                  x={x}
                  y={pad.top + plotH + 22}
                  textAnchor="middle"
                  fill="#9CA3AF"
                  fontSize="11.5"
                  className="font-mono-tabular"
                >
                  {qm.label}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#collapseAreaGrad)" />
          <path d={linePath} fill="none" stroke="#EF4444" strokeWidth="2.4" strokeLinejoin="round" />

          {plays.map((p, idx) => {
            const x = toX(p.x);
            const bandW = Math.max(4, plotW / plays.length);
            return (
              <rect
                key={p.id}
                x={x - bandW / 2}
                y={pad.top}
                width={bandW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            );
          })}

          {game.milestones.map((m, idx) => {
            const x = toX(m.elapsed_sec);
            const y = toY(m.dal_wp);
            const isSelected = hoveredIdx === null && activeMilestoneIdx === idx;
            return (
              <g
                key={m.play_id}
                className="cursor-pointer"
                onClick={() => {
                  setHoveredIdx(null);
                  setActiveMilestoneIdx(idx);
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 10 : 8.5}
                  fill={isSelected ? '#DC2626' : '#131519'}
                  stroke={isSelected ? '#F3F0EA' : '#EF4444'}
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fill="#F3F0EA"
                  fontSize="10"
                  fontWeight="700"
                  className="font-mono-tabular pointer-events-none"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {hoveredIdx !== null && (
            <g className="pointer-events-none">
              <line
                x1={toX(inspectedPlay.x)}
                x2={toX(inspectedPlay.x)}
                y1={pad.top}
                y2={pad.top + plotH}
                stroke="rgba(243,240,234,0.45)"
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(inspectedPlay.x)}
                cy={toY(inspectedPlay.wp)}
                r={5.5}
                fill="#F3F0EA"
                stroke="#DC2626"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-white/10">
          {game.milestones.map((m, idx) => {
            const isSelected = hoveredIdx === null && activeMilestoneIdx === idx;
            return (
              <button
                key={m.play_id}
                type="button"
                onClick={() => {
                  setHoveredIdx(null);
                  setActiveMilestoneIdx(idx);
                }}
                className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1A1D23] border-[#DC2626]'
                    : 'bg-[#0B0C0E]/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono-tabular mb-1.5">
                  <span className="text-[#EF4444] font-semibold">
                    0{idx + 1}. Q{m.qtr} · {m.time}
                  </span>
                  <span className="text-[#F3F0EA]">
                    {(m.dal_wp * 100).toFixed(1)}% · {m.score}
                  </span>
                </div>
                <p className="text-xs md:text-sm text-[#E5E7EB] leading-snug">{m.label}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
