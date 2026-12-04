import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import type { CowboysLoss } from '../types';

interface Props {
  losses: CowboysLoss[];
  anatomyIds: string[];
  onInspectAnatomy: (gid: string) => void;
}

type FilterKey = 'all' | 'playoffs' | 'collapse90' | 'spotlight' | 'division';

const ROUND_LABEL: Record<string, string> = {
  REG: 'Regular Season',
  WC: 'Wild Card Playoff',
  DIV: 'Divisional Playoff',
  CON: 'Conference Championship',
  SB: 'Super Bowl',
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatFullDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const paddedDay = String(d).padStart(2, '0');
  return `${MONTH_NAMES[m - 1]} ${paddedDay}, ${y}`;
}

function getGameContext(loss: CowboysLoss): string {
  const flags: string[] = [];
  if (loss.thanksgiving) flags.push('Thanksgiving Day');
  else if (loss.primetime) flags.push('Primetime');
  if (loss.div_game) flags.push('Division Rival');
  return flags.length > 0 ? flags.join(' · ') : 'Standard';
}

export default function WorstLossesLedger({ losses, anatomyIds, onInspectAnatomy }: Props) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState<number>(15);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return losses.filter((l) => {
      if (filter === 'playoffs' && l.game_type === 'REG') return false;
      if (filter === 'collapse90' && l.peak_wp < 0.9) return false;
      if (filter === 'spotlight' && !l.thanksgiving && !l.primetime) return false;
      if (filter === 'division' && !l.div_game) return false;
      if (q) {
        const fullDate = formatFullDate(l.gameday);
        const hay = `${l.gameday} ${fullDate} ${l.opp} ${l.opp_name} ${l.season} ${ROUND_LABEL[l.game_type]} ${getGameContext(l)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [losses, filter, query]);

  const visible = filtered.slice(0, limit);

  const filterButtons: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All Losses', count: losses.length },
    { key: 'playoffs', label: 'Playoffs', count: losses.filter((l) => l.game_type !== 'REG').length },
    { key: 'collapse90', label: '90%+ Peak Win Probability', count: losses.filter((l) => l.peak_wp >= 0.9).length },
    { key: 'spotlight', label: 'Thanksgiving & Primetime', count: losses.filter((l) => l.thanksgiving || l.primetime).length },
    { key: 'division', label: 'Division Rivals', count: losses.filter((l) => l.div_game).length },
  ];

  return (
    <section id="ledger" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-7">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            01. The Ledger of Pain
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
            Every Cowboys Loss Since 2000, Ranked by Heartbreak
          </h2>
        </div>
        <p className="text-sm text-[#9CA3AF] max-w-md leading-relaxed">
          Each loss is scored as <span className="font-mono-tabular text-[#F3F0EA]">(Peak Win Probability)³ × 100 × Stakes</span>. A collapse from 95% win probability hurts 6.9× more than a blowout where Dallas never contended.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5 min-w-0">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#131519] border border-white/10 rounded-lg max-w-full">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => {
                setFilter(btn.key);
                setLimit(15);
              }}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === btn.key
                  ? 'bg-[#DC2626] text-white'
                  : 'text-[#9CA3AF] hover:text-[#F3F0EA]'
              }`}
            >
              {btn.label} ({btn.count})
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter opponent, round, or year..."
            aria-label="Filter losses by opponent, round, or year"
            className="w-full bg-[#131519] border border-white/10 rounded-md pl-9 pr-3 py-2.5 text-xs text-[#F3F0EA] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </div>

      <div className="w-full min-w-0 bg-[#131519] border border-white/10 rounded-lg overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="h-11 border-b border-white/15 bg-[#171A20] text-[11px] font-mono-tabular uppercase tracking-wider text-[#9CA3AF] divide-x divide-white/[0.06]">
                <th className="py-3 px-4 whitespace-nowrap text-right w-14">Rank</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Date</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Round</th>
                <th className="py-3 px-4 whitespace-nowrap text-center">Location</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Game Context</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Opponent</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Final Score</th>
                <th className="py-3 px-4 whitespace-nowrap text-left">Peak Win Probability</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Stakes Multiplier</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Pain Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] text-xs sm:text-sm">
              {visible.map((loss) => {
                const overallRank = losses.findIndex((x) => x.game_id === loss.game_id) + 1;
                const hasAnatomy = anatomyIds.includes(loss.game_id);

                return (
                  <tr
                    key={loss.game_id}
                    className="h-12 odd:bg-transparent even:bg-white/[0.02] hover:bg-white/[0.05] transition-colors divide-x divide-white/[0.06]"
                  >
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#9CA3AF] text-right align-middle whitespace-nowrap">
                      #{overallRank}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#E5E7EB] align-middle whitespace-nowrap">
                      {formatFullDate(loss.gameday)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#E5E7EB] align-middle whitespace-nowrap">
                      {ROUND_LABEL[loss.game_type]}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#9CA3AF] text-center align-middle whitespace-nowrap">
                      {loss.home ? 'Home' : 'Away'}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#D1D5DB] align-middle whitespace-nowrap">
                      {getGameContext(loss)}
                    </td>
                    <td className="py-3 px-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-4 min-w-[230px]">
                        <span className="font-medium text-[#F3F0EA]">
                          {loss.home ? 'vs' : 'at'} {loss.opp_name}
                        </span>
                        {hasAnatomy && (
                          <button
                            type="button"
                            onClick={() => onInspectAnatomy(loss.game_id)}
                            className="inline-flex items-center gap-0.5 text-xs text-[#EF4444] hover:underline shrink-0 cursor-pointer"
                          >
                            <span>Autopsy</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-xs text-[#E5E7EB] align-middle whitespace-nowrap">
                      {loss.dal_score}–{loss.opp_score}
                    </td>
                    <td className="py-3 px-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden shrink-0">
                          <div
                            className="h-full bg-[#DC2626]"
                            style={{ width: `${Math.round(loss.peak_wp * 100)}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-xs font-medium text-[#F3F0EA] w-12 text-right">
                          {(loss.peak_wp * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-xs text-[#9CA3AF] align-middle whitespace-nowrap">
                      {loss.stakes_mult.toFixed(2)}×
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-xs sm:text-sm font-bold text-[#EF4444] align-middle whitespace-nowrap">
                      {loss.pain.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-[#9CA3AF]">
                    No losses match that filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#9CA3AF]">
          <span className="leading-relaxed">
            Showing {visible.length} of {filtered.length} matching losses · Swipe table horizontally on narrow screens to view all columns
          </span>
          {filtered.length > visible.length && (
            <div className="flex items-center gap-2.5 shrink-0">
              {limit < 50 && filtered.length > 15 && (
                <button
                  type="button"
                  onClick={() => setLimit(50)}
                  className="px-3.5 py-2 border border-white/15 rounded-md text-[#F3F0EA] hover:border-white/35 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Show Top 50
                </button>
              )}
              <button
                type="button"
                onClick={() => setLimit(filtered.length)}
                className="px-3.5 py-2 bg-[#1A1D23] border border-white/15 rounded-md text-[#F3F0EA] hover:border-[#DC2626] transition-colors whitespace-nowrap cursor-pointer"
              >
                Show All ({filtered.length})
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
