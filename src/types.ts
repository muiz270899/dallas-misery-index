export interface CowboysSummary {
  abbr: string;
  name: string;
  conf: string;
  div: string;
  total_pain: number;
  avg_pain_per_loss: number;
  false_hope_score: number;
  wins: number;
  losses: number;
  ties: number;
  reg_wins: number;
  reg_implied_wins: number;
  expectations_gap: number;
  po_wins: number;
  po_losses: number;
  po_led_losses: number;
  po_one_score_losses: number;
  po_fav_losses: number;
  collapses_90: number;
  collapses_80: number;
  collapses_75: number;
  tg_losses: number;
  pt_losses: number;
  ccg_apps_00_25: number;
  sb_apps_00_25: number;
  sb_wins_00_25: number;
  ten_win_seasons: number;
  ten_win_no_ccg: number;
  last_ccg: number | null;
  last_sb_app: number | null;
  last_sb_win: number | null;
  ccg_drought_seasons: number;
  sb_app_drought_seasons: number;
  sb_win_drought_seasons: number;
  pain_rank: number;
  avg_pain_rank: number;
  false_hope_rank: number;
}

export interface CowboysSeason {
  season: number;
  wins: number;
  losses: number;
  ties: number;
  implied_wins: number;
  expectations_gap: number;
  pain: number;
  false_hope: number;
  po_result: string;
  po_losses: number;
  top_loss: {
    game_id: string;
    opp: string;
    gameday: string;
    score: string;
    peak_wp: number;
    pain: number;
    game_type: string;
  } | null;
}

export interface CowboysLoss {
  game_id: string;
  season: number;
  week: number;
  gameday: string;
  gametime: string;
  weekday: string;
  game_type: string;
  opp: string;
  opp_name: string;
  home: boolean;
  dal_score: number;
  opp_score: number;
  margin: number;
  peak_wp: number;
  peak_wp_q4: number;
  pregame_wp: number;
  spread_for_dal: number;
  stakes_mult: number;
  pain: number;
  false_hope: number;
  thanksgiving: boolean;
  primetime: boolean;
  div_game: boolean;
  led: boolean;
  max_lead: number;
  peak_meta: { qtr: number; time: string; score: string } | null;
}

export interface AnatomyPlay {
  id: number;
  qtr: number;
  t: string;
  x: number;
  wp: number;
  s: string;
  pt: string;
  d: string;
}

export interface AnatomyMilestone {
  play_id: number;
  qtr: number;
  time: string;
  elapsed_sec: number;
  dal_wp: number;
  score: string;
  label: string;
  desc: string;
}

export interface AnatomyGame {
  game_id: string;
  title: string;
  subtitle: string;
  summary: string;
  peak_wp: number;
  milestones: AnatomyMilestone[];
  plays: AnatomyPlay[];
}

export interface CrossSportDrought {
  league: string;
  team: string;
  last_title: number;
  seasons_drought: number;
  note: string;
}

export interface SufferingDataset {
  meta: {
    seasons_range: string;
    games_analyzed: number;
    pbp_games_matched: number;
    sources: { name: string; url: string }[];
  };
  cowboys_summary: CowboysSummary;
  cowboys_seasons: CowboysSeason[];
  cowboys_losses: CowboysLoss[];
  anatomy: Record<string, AnatomyGame>;
  league_rankings: CowboysSummary[];
  cross_sport_droughts: CrossSportDrought[];
}
