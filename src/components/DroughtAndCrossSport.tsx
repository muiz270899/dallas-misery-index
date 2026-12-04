import type { CowboysSummary, CrossSportDrought } from '../types';

interface Props {
  summary: CowboysSummary;
  crossSport: CrossSportDrought[];
}

export default function DroughtAndCrossSport({ summary, crossSport }: Props) {
  const maxDrought = Math.max(...crossSport.map((c) => c.seasons_drought), 80);

  return (
    <section id="drought" className="w-full min-w-0 py-12 md:py-20 border-b border-white/10">
      <div className="mb-8">
        <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
          06. The Championship Drought &amp; Cross-Sport Context
        </p>
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F3F0EA] text-balance">
          Thirty Seasons Without Conference Championship Sunday
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 min-w-0 bg-[#131519] border border-white/10 rounded-lg p-6">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-4">
            NFL Postseason Heartbreak Ledger (2000–2025)
          </p>
          <dl className="divide-y divide-white/10 text-sm">
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">Seasons Since Last Super Bowl Win</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#EF4444]">
                {summary.sb_win_drought_seasons}
              </dd>
            </div>
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">Seasons Since Last NFC Championship</dt>
              <dd className="font-mono-tabular text-2xl font-bold text-[#EF4444]">
                {summary.ccg_drought_seasons}
              </dd>
            </div>
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">Postseason Record (2000–2025)</dt>
              <dd className="font-mono-tabular font-semibold text-[#F3F0EA]">
                {summary.po_wins}–{summary.po_losses}
              </dd>
            </div>
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">Playoff Losses After Leading</dt>
              <dd className="font-mono-tabular font-semibold text-[#F3F0EA]">
                {summary.po_led_losses} of {summary.po_losses}
              </dd>
            </div>
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">One-Score Playoff Losses (8 points or fewer)</dt>
              <dd className="font-mono-tabular font-semibold text-[#F3F0EA]">
                {summary.po_one_score_losses} of {summary.po_losses}
              </dd>
            </div>
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <dt className="text-[#9CA3AF]">Playoff Losses as Betting Favorite</dt>
              <dd className="font-mono-tabular font-semibold text-[#F3F0EA]">
                {summary.po_fav_losses}
              </dd>
            </div>
          </dl>
          <p className="mt-4 pt-4 border-t border-white/10 text-xs text-[#9CA3AF] leading-relaxed">
            Every other NFC franchise has appeared in at least one NFC Championship Game since 2010. Dallas last played in one on January 14, 1996.
          </p>
        </div>

        <div className="lg:col-span-7 min-w-0 bg-[#131519] border border-white/10 rounded-lg p-6">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
            Cross-Sport Drought Comparison (Active Through 2026)
          </p>
          <p className="text-sm text-[#D1D5DB] mb-6 leading-relaxed">
            By raw seasons without a title, Dallas trails historic multi-generation droughts in baseball, hockey, and basketball—yet mirrors Toronto’s pattern of regular-season contention paired with early postseason collapses.
          </p>

          <div className="space-y-5">
            {crossSport.map((item) => {
              const isDal = item.team === 'Dallas Cowboys';
              const pct = (item.seasons_drought / maxDrought) * 100;
              return (
                <div key={item.team}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm mb-1.5">
                    <div className="min-w-0">
                      <span className="font-mono-tabular text-xs text-[#9CA3AF] mr-2">
                        {item.league}
                      </span>
                      <span className={isDal ? 'font-bold text-[#EF4444]' : 'font-semibold text-[#F3F0EA]'}>
                        {item.team}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#F3F0EA] whitespace-nowrap">
                      {item.seasons_drought} seasons (last: {item.last_title})
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-white/5 rounded-sm overflow-hidden mb-1.5">
                    <div
                      className={isDal ? 'h-full bg-[#DC2626]' : 'h-full bg-[#4B5563]'}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#9CA3AF]">{item.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
