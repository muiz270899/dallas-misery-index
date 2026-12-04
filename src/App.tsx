import { useState } from 'react';
import rawData from './data/suffering_data.json';
import type { SufferingDataset } from './types';
import WorstLossesLedger from './components/WorstLossesLedger';
import SeasonSufferingChart from './components/SeasonSufferingChart';
import CollapseAnatomy from './components/CollapseAnatomy';
import ExpectationsChart from './components/ExpectationsChart';
import LeagueRankings from './components/LeagueRankings';
import DroughtAndCrossSport from './components/DroughtAndCrossSport';

const data = rawData as unknown as SufferingDataset;
const HERO_IMAGE = '/src/assets/images/hero_stadium_night_1796405313820.jpg';

export default function App() {
  const [selectedAnatomyId, setSelectedAnatomyId] = useState<string>('2006_18_DAL_SEA');
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const summary = data.cowboys_summary;

  const handleInspectAnatomy = (gid: string) => {
    setSelectedAnatomyId(gid);
    const el = document.getElementById('anatomy');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0C0E] text-[#F3F0EA] overflow-x-hidden">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0C0E]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="font-display text-base sm:text-xl font-bold tracking-tight text-[#F3F0EA] whitespace-nowrap shrink-0"
          >
            The Dallas Misery Index
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#9CA3AF]">
            <a href="#ledger" className="hover:text-[#F3F0EA] transition-colors whitespace-nowrap shrink-0">
              Ledger
            </a>
            <a href="#seasons" className="hover:text-[#F3F0EA] transition-colors whitespace-nowrap shrink-0">
              Seasons
            </a>
            <a href="#anatomy" className="hover:text-[#F3F0EA] transition-colors whitespace-nowrap shrink-0">
              Anatomy
            </a>
            <a href="#expectations" className="hover:text-[#F3F0EA] transition-colors whitespace-nowrap shrink-0">
              Expectations
            </a>
            <a href="#rankings" className="hover:text-[#F3F0EA] transition-colors whitespace-nowrap shrink-0">
              Rankings
            </a>
          </nav>

          <a
            href="#methodology"
            className="px-3.5 sm:px-4 py-2 text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Methodology
          </a>
        </div>
      </header>

      {/* Hero Broadsheet */}
      <section id="top" className="relative border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Empty American football stadium field under misty night floodlights"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover opacity-40"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1A0D0E] via-[#0B0C0E] to-[#131519]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0C0E]/75 via-[#0B0C0E]/70 to-[#0B0C0E]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 md:pt-20 md:pb-16">
          <p className="text-[11px] sm:text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-4">
            Empirical Postmortem · 2000–2025 Seasons · {data.meta.games_analyzed.toLocaleString()} NFL Games Analyzed
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 min-w-0">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F3F0EA] leading-[1.08] text-balance mb-4 sm:mb-5">
                How Miserable Has It Been to Love the Dallas Cowboys?
              </h1>
              <p className="text-sm sm:text-lg text-[#D1D5DB] max-w-2xl leading-relaxed">
                Ranked <span className="font-mono-tabular text-[#F3F0EA] font-semibold">#{summary.pain_rank} of 32</span> in total suffering,{' '}
                <span className="font-mono-tabular text-[#EF4444] font-semibold">#1 in unfulfilled contention among franchises with zero Conference Championship appearances since 2000</span>: 224.5 regular-season wins, 9 ten-win seasons, 10 playoff exits, and zero NFC Championship appearances since 1995.
              </p>
            </div>

            <div className="lg:col-span-5 min-w-0 text-left lg:text-right">
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-1">
                Headline Suffering Index (2000–2025)
              </p>
              <div className="font-mono-tabular text-5xl sm:text-7xl font-bold tracking-tight text-[#EF4444]">
                {summary.total_pain.toLocaleString('en-US', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </div>
              <p className="text-xs font-mono-tabular text-[#9CA3AF] mt-2">
                Sum of {summary.losses} losses · {summary.avg_pain_per_loss.toFixed(1)} average pain per loss (#{summary.avg_pain_rank} in NFL)
              </p>
            </div>
          </div>

          {/* 4-Column Broadsheet KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/10 bg-[#131519]/90 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-white/10 mt-8 sm:mt-12">
            <div className="p-4 sm:p-5 border-r border-white/10 sm:border-r-0">
              <p className="text-xs text-[#9CA3AF] mb-1">League Suffering Rank</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F0EA]">
                #{summary.pain_rank} <span className="text-xs sm:text-sm font-normal text-[#9CA3AF]">of 32</span>
              </p>
              <p className="text-[11px] sm:text-xs text-[#9CA3AF] mt-1">
                #{summary.avg_pain_rank} in average pain per loss
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#9CA3AF] mb-1">90%+ Win Probability Collapses</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#EF4444]">
                {summary.collapses_90} <span className="text-xs sm:text-sm font-normal text-[#9CA3AF]">losses</span>
              </p>
              <p className="text-[11px] sm:text-xs text-[#9CA3AF] mt-1">
                {summary.collapses_80} reaching 80%+ win probability
              </p>
            </div>

            <div className="p-4 sm:p-5 border-r border-white/10 sm:border-r-0 lg:border-t-0 sm:border-t">
              <p className="text-xs text-[#9CA3AF] mb-1">10-Win Tease Seasons</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F3F0EA]">
                {summary.ten_win_no_ccg} of {summary.ten_win_seasons}
              </p>
              <p className="text-[11px] sm:text-xs text-[#9CA3AF] mt-1">
                Zero Conference Championship appearances
              </p>
            </div>

            <div className="p-4 sm:p-5 lg:border-t-0 sm:border-t">
              <p className="text-xs text-[#9CA3AF] mb-1">NFC Championship Drought</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#EF4444]">
                {summary.ccg_drought_seasons} <span className="text-xs sm:text-sm font-normal text-[#9CA3AF]">seasons</span>
              </p>
              <p className="text-[11px] sm:text-xs text-[#9CA3AF] mt-1">
                Longest active drought in the NFC (1995)
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-w-0">
        <WorstLossesLedger
          losses={data.cowboys_losses}
          anatomyIds={Object.keys(data.anatomy)}
          onInspectAnatomy={handleInspectAnatomy}
        />

        <SeasonSufferingChart
          seasons={data.cowboys_seasons}
          totalPain={summary.total_pain}
          teams={data.league_rankings}
        />

        <CollapseAnatomy
          anatomy={data.anatomy}
          selectedGameId={selectedAnatomyId}
          onSelectGame={setSelectedAnatomyId}
        />

        <ExpectationsChart
          seasons={data.cowboys_seasons}
          summary={summary}
        />

        <LeagueRankings teams={data.league_rankings} />

        <DroughtAndCrossSport
          summary={summary}
          crossSport={data.cross_sport_droughts}
        />
      </main>

      {/* Methodology & Data Sources Footer */}
      <footer id="methodology" className="bg-[#08090B] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 pb-10 border-b border-white/10">
            <div className="lg:col-span-7 min-w-0">
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-2">
                07. Methodology &amp; Exact Formulas
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#F3F0EA] mb-4">
                Every Number Reproducible From Raw nflverse Data
              </h2>
              <div className="space-y-4 text-sm text-[#D1D5DB] leading-relaxed">
                <p>
                  <strong className="text-[#F3F0EA]">1. Game Pain Index:</strong> For each loss (<span className="font-mono-tabular">team_score &lt; opp_score</span>), we take the team’s peak in-game win probability <span className="font-mono-tabular">P_peak</span> across valid scrimmage and special-teams plays (excluding the 2000 opening-kickoff pre-snap artifact at Q1 15:00) and compute{' '}
                  <span className="font-mono-tabular text-[#F3F0EA]">GamePain = (P_peak)³ × 100 × M_stakes</span>. Cubing <span className="font-mono-tabular">P_peak</span> ensures a collapse from 95% win probability hurts 6.9× more than a loss peaking at 50%.
                </p>
                <p>
                  <strong className="text-[#F3F0EA]">2. Stakes Multiplier (M_stakes):</strong>{' '}
                  <span className="font-mono-tabular text-[#F3F0EA]">M_stakes = W_round × W_window × W_div</span>, where{' '}
                  <span className="font-mono-tabular">W_round</span> is 1.0 (Regular Season), 2.5 (Wild Card), 3.5 (Divisional), 5.0 (Conference Championship), or 7.0 (Super Bowl);{' '}
                  <span className="font-mono-tabular">W_window</span> is 1.40 (Thanksgiving Day), 1.25 (Primetime ≥19:00 Eastern or Monday Night), or 1.00; and{' '}
                  <span className="font-mono-tabular">W_div</span> is 1.25 for division rivals or 1.00 otherwise.
                </p>
                <p>
                  <strong className="text-[#F3F0EA]">3. Implied Wins &amp; Expectations Gap:</strong> Pre-game win probability is derived directly from closing point spreads in <span className="font-mono-tabular">games.csv</span> via the standard NFL normal model{' '}
                  <span className="font-mono-tabular text-[#F3F0EA]">Φ(spread / 13.45)</span>, summed over each regular season and compared against actual wins.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#9CA3AF] mb-3">
                Primary Data Sources
              </p>
              <ul className="space-y-3 text-sm">
                {data.meta.sources.map((src) => (
                  <li key={src.url} className="border border-white/10 bg-[#131519] rounded-md p-4">
                    <p className="font-semibold text-[#F3F0EA]">{src.name}</p>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono-tabular text-xs text-[#EF4444] hover:underline break-all mt-1 inline-block"
                    >
                      {src.url}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#9CA3AF] mt-4 leading-relaxed">
                Dataset coverage: {data.meta.seasons_range} ({data.meta.games_analyzed.toLocaleString()} completed games; {data.meta.pbp_games_matched.toLocaleString()} matched play-by-play files; 2 non-Dallas 2000 games without play-by-play data use spread-implied win probability fallback).
              </p>
              <p className="text-xs text-[#9CA3AF] mt-2 leading-relaxed">
                Opponent names use each franchise's current name (for example, Washington Commanders for the franchise that played as the Redskins in 2005).
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9CA3AF]">
            <span>The Dallas Misery Index · Open-Source Empirical Sports Broadsheet</span>
            <span className="font-mono-tabular">
              Reproduce: python3 scripts/build_data.py &amp;&amp; python3 scripts/verify_data.py
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
