# The Dallas Misery Index

Quantifying how miserable it has been to be a Dallas Cowboys fan from **2000 to 2025** using real play-by-play win probability, closing betting lines, and playoff outcomes across all 32 NFL franchises.

## Headline Findings (2000–2025)

- **Headline Suffering Index:** **9,052.0** (across 206 regular-season and postseason losses)
- **NFL League Rank (Total Suffering):** **#20 of 32** (Cleveland, Detroit, San Francisco, and the Chargers accumulate more total loss points from higher loss counts or deeper playoff runs)
- **NFL Rank (Average Pain Per Loss):** **#9 of 32** (**43.94** per loss)
- **10-Win False Hope Seasons:** **9 of 9** — every single Cowboys season with ≥10 regular-season wins ended before Conference Championship Sunday (most in the NFL among teams with 0 title-game appearances)
- **90%+ Win Probability Collapses:** **15** losses where Dallas held ≥90% in-game win probability (`38` losses at ≥80%)
- **Playoff Heartbreak:** **4–10** postseason record, **6** playoff losses after holding a scoreboard lead, and **7** one-score playoff losses (≤8 points)
- **Championship & Conference Title Drought:** **30 consecutive seasons** (last NFC Championship and Super Bowl win: 1995 season, January 1996) — longest active Conference Championship drought in the NFC.

---

## Data Sources (100% Real Data)

Every figure on the page is derived programmatically from two public nflverse datasets:

1. **Game Results, Betting Lines & Broadcast Context (`games.csv`)**
   `https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv`
   Used for final scores, closing point spreads (`spread_line`), `game_type` (`REG`, `WC`, `DIV`, `CON`, `SB`), `div_game`, `weekday`, `gameday`, and `gametime` across all 7,017 completed games from 2000–2025.
2. **Play-by-Play Win Probability (`nflverse-data` tag `pbp`)**
   `https://github.com/nflverse/nflverse-data/releases/download/pbp/play_by_play_{season}.csv.gz` (seasons 2000–2025)
   Used for play-by-play win probability (`home_wp`, `away_wp = 1 - home_wp`) and play-level scoreboard states (`total_home_score`, `total_away_score`).
   - *Data Hygiene Note:* Across 1.2M+ plays, 241 games in `2000` contain a known pre-snap opening-kickoff artifact (`qtr == 1`, `time == '15:00'`, `play_type == 'kickoff'`) and 11 games in `2010–2011` contain pre-game marker rows (`play_type == ''`). Filtering strictly to valid scrimmage/special-teams plays (`pass`, `run`, `punt`, `field_goal`, `qb_kneel`, `qb_spike`, `kickoff`, `extra_point`, `no_play`) and excluding the Q1 15:00 kickoff row eliminates all artifacts with zero remaining anomalies.
   - *Fallback Note:* 2 non-Dallas 2000 regular-season games (`2000_03_SD_KC`, `2000_06_BUF_MIA`) have no play-by-play rows in nflverse; for those 2 games, `P_peak` falls back to the spread-implied win probability $\Phi(\text{spread} / 13.45)$.

Franchise relocations are normalized to current abbreviations (`OAK -> LV`, `SD -> LAC`, `STL -> LA`). Franchise names are likewise shown under their current names (for example, Washington Commanders for the franchise that played as the Redskins in 2005).

---

## Exact Formulas

### 1. Game Pain Score (Headline Metric)

Wins and ties contribute `0`. For every loss (`team_score < opp_score`):

$$\text{GamePain} = (P_{\text{peak}})^3 \times 100 \times M_{\text{stakes}}$$

- $P_{\text{peak}} \in [0, 1]$: Maximum in-game win probability (`home_wp` or `away_wp`) reached by the losing team across all valid plays in the game.
- Cubing $P_{\text{peak}}$ ensures late collapses hurt dramatically more than non-competitive blowouts: a loss peaking at **95%** WP scores **85.7** base pain, whereas a loss peaking at **50%** WP scores **12.5** base pain (**6.86×** higher).
- **Headline Suffering Index** = $\sum_{\text{losses 2000–2025}} \text{GamePain}$.

### 2. Stakes Multiplier ($M_{\text{stakes}}$)

$$M_{\text{stakes}} = W_{\text{round}} \times W_{\text{window}} \times W_{\text{div}}$$

- **$W_{\text{round}}$**: `REG = 1.0`, `WC = 2.5`, `DIV = 3.5`, `CON = 5.0`, `SB = 7.0`
- **$W_{\text{window}}$**:
  - `1.40` if Thanksgiving Day (`weekday == "Thursday"` and November 22–28)
  - `1.25` if Primetime (`gametime >= 19:00 ET` or `weekday == "Monday"`, excluding Thanksgiving)
  - `1.00` otherwise
- **$W_{\text{div}}$**: `1.25` if `div_game == 1`, else `1.00`

### 3. Spread-Implied Expected Wins & Expectations Gap

Closing point spreads from `games.csv` (`spread_line`, positive = home favored) are converted to pre-game implied win probabilities using the standard NFL normal scoring margin model ($\sigma = 13.45$ points):

$$P_{\text{implied, home}} = \Phi\left(\frac{\text{spread line}}{13.45}\right), \quad P_{\text{implied, away}} = 1 - P_{\text{implied, home}}$$

Summing $P_{\text{implied}}$ across each team's regular-season games yields **Spread-Implied Expected Wins**, and $\text{Expectations Gap} = \text{Actual Wins} - \text{Implied Wins}$.

### 4. False Hope Area

For each loss, we compute mean excess win probability above 50% across valid plays:

$$\text{FalseHope} = \left(\frac{1}{N_{\text{plays}}} \sum_{i=1}^{N_{\text{plays}}} \max(0, \text{WP}_i - 0.50)\right) \times 100 \times M_{\text{stakes}}$$

---

## Reproducing & Verifying Every Number

```bash
# 1. Download raw nflverse data and regenerate src/data/suffering_data.json
python3 scripts/build_data.py

# 2. Independently recompute DAL total from raw CSV/gz files and verify season/loss sums
python3 scripts/verify_data.py

# 3. Install dependencies, run dev server, or build standalone single-file HTML (docs/index.html)
npm install
npm run build
node scripts/make_standalone.mjs
```

`docs/index.html` is a self-contained single-file HTML bundle with all CSS, JavaScript, data, and hero imagery inlined, ready to deploy directly to GitHub Pages.

---

## Publication notes

- This app was originally built from a written brief in an environment that could not push to GitHub or capture a screenshot, so the project was exported as a ZIP and published here by Muse on the owner's behalf. No metric, formula, or data value was changed in the process.
- **Independent audit (2026-12-05):** every figure was recomputed from the raw nflverse files (games.csv + play-by-play parquets) using only the methodology documented above, with a separate script that shares no code with `build_data.py`. Result: the Dallas headline (9,052.0), all 26 season totals, all 206 loss rows (including the full top-15 ledger with peaks, stakes, and pain), and the complete 32-team league table (total pain, average pain per loss, and loss counts for every franchise) all match the shipped dataset exactly. Tied games correctly contribute no pain.
- **Mobile layout tidy (2026-12-05, presentation only):** on phone-width screens the Ledger of Pain now renders as a card list instead of the wide table (the Pain Score column was previously cut off off-screen), and the league-rankings table hides its secondary columns below the `md` breakpoint so it fits without sideways scrolling. Desktop rendering is unchanged, and no numbers were touched.
- **Mid-width tidy (2026-12-05, presentation only):** at tablet / desktop-mode widths (~768–1023 px) the rankings table now keeps only its five core columns and slimmer cell padding so nothing is cut off; all ten columns return at `lg` (1024 px) and wider, where they fit. The Ledger table's minimum column widths and the top-bar navigation were adjusted the same way (the nav previously overflowed the page by a few pixels at exactly 768 px). Verified by rendering at 360 / 390 / 768 / 980 / 1024 / 1280 / 1366 px: no page overflow and no sideways table scrolling at any of those widths.
- **Rebuild to the owner's revisions (2026-12-05, presentation only):** the owner had asked for three further revisions that only ever existed in the original build environment; they are now implemented here. (1) The Ledger of Pain was rebuilt with separate columns — Date, Round, Location, Game Context, Opponent, Final Score, Peak Win Probability, Stakes Multiplier, Pain Score, Autopsy — with every label and team name written in full, no abbreviations (dates read "January 06, 2007"; opponents read "vs New York Giants" / "at Seattle Seahawks"). (2) The league-rankings table likewise uses full column headers ("Losses After Reaching 90% Win Probability", "10-Win Seasons Without a Conference Championship Game", and so on) and always shows full franchise names. (3) Both tables now use uniform row heights (48 px ledger, 44 px rankings), subtle zebra striping, thin column dividers, and right-aligned tabular numerals. On phones the Ledger keeps its card list (now also in full wording) and the rankings table trims to its core columns; the wide Ledger table scrolls inside its own frame at 768–1024 px and fits fully from 1280 px up. No data or formula changed; the dataset is byte-identical to the audited one.
- **Alignment pass against the original app (2026-12-05, presentation only):** the published page was compared section by section against the app in its original build environment (which carries the owner's revision rounds), and every wording/structure difference was aligned to the app: the Ledger uses the app's exact column set and labels (rounds read "Divisional Playoff" / "Wild Card Playoff", a context-free game reads "Standard", the Autopsy link sits inside the Opponent cell, filter "90%+ Peak Win Probability", search hint "Filter losses by opponent, round, or year", and the "Swipe table horizontally on narrow screens" footer note); the rankings table matches the app's eleven columns including Division, its sort and conference labels, the "Circle size" scatter note, and its footer line; hero cards read "90%+ Win Probability Collapses" and "10-Win Tease Seasons"; the Expectations labels read "Implied Wins / Actual Wins / Net Gap" with "implied wins" card wording; the season panel's worst-loss line keeps the app's raw date and "Pain" label; and the methodology text uses the app's expanded forms ("Regular Season", "Thanksgiving Day", "Eastern or Monday Night", "play-by-play data"). On narrow screens both tables now behave like the app — they swipe inside their own frames while the page itself never scrolls sideways. No data or formula changed.
- Build note: on current npm versions, install with `npm install --legacy-peer-deps` (the pinned `esbuild` range predates the peer range Vite 8 requests).

Genuine-code pass (2026-12-05 ~02:36–02:40 WIB): at Muiz's order the project
was re-downloaded from the original build environment and the
repo now carries the genuine revised source verbatim (all seven component
files), replacing the hand-aligned reconstruction; the dataset is byte-identical
and the live page is the fresh build of the genuine code (md5
67d6ba81edba4ae3d9360584dc265f8b), verified byte-identical against the raw repo
files. The hand-aligned version is preserved in the repo's git history and in a
local backup. Conversation artifacts from the export (build logs
and uploaded screenshots under public/assets) were deliberately not published.

- **Audit-fix pass (2026-12-05, wording and hygiene only):** an independent line-by-line audit of the live page and this repo re-verified every statistic against primary nflverse data (9,052.0 total pain, 206 losses, all 26 season records, the full 32-team table, every Ledger score, date and flag) and raised wording issues, fixed in this pass: (1) the hero now reads "#20 of 32 in total suffering" — the #20 is the total-suffering rank, not a loss-volume rank — and "#1 in unfulfilled contention among franchises with zero Conference Championship appearances since 2000"; (2) the rankings introduction carries the same zero-title-game-appearances qualifier for the 10-win-seasons lead (unqualified, Indianapolis has 11 such seasons and Green Bay, Baltimore and Pittsburgh 10 each); (3) the cross-sport panel is titled "(Active Droughts)" instead of "(Active Through 2026)", because the Dallas row counts completed seasons through 2025 while the reference rows use calendar-year differences; (4) season records display in NFL convention (2025 reads 7–9–1, not 7.5–9–1; the 224.5 wins figure remains the spread-metric value where it belongs, in the Expectations section); (5) the methodology (page footer, and Data Sources above) now discloses that franchise names are shown under their current names; (6) the unused scaffold dependencies `@google/genai`, `express`, `dotenv` and `@types/express` were removed from `package.json` / `package-lock.json` — none of them was ever imported or bundled — and a leftover scaffold phrase was removed from a `vite.config.ts` comment. Table behaviour, stated plainly (this supersedes two earlier notes in this section, which described a previous build): the wide Ledger and Rankings tables scroll horizontally inside their own frames whenever the viewport is narrower than the table — at 1366 px the Ledger's last columns sit past the frame's right edge, exactly as its "Swipe table horizontally" footer says — while the page itself never overflows at any width. The dataset is byte-identical to the audited one; no number changed. This repo was recreated fresh on 2026-12-05 at the owner's order, so its history begins with the cleaned files. Current live build: `docs/index.html` md5 6f8d1bf5d1e3ec2dc86364840966e22f.
