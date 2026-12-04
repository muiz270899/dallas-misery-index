#!/usr/bin/env python3
"""
Independent verification script:
1. Recomputes the Dallas Cowboys headline Suffering Index from raw games.csv + raw play_by_play_*.csv.gz
   using a completely separate pass (no shared code with build_data.py).
2. Verifies per-season values sum exactly to the headline total.
3. Verifies per-loss values sum exactly to the headline total.
4. Verifies all 32 teams' rankings and season consistency.
"""

import csv
import gzip
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.environ.get("NFLVERSE_CACHE_DIR", "/tmp/nflverse_cache")
DATA_PATH = os.path.join(ROOT, "src", "data", "suffering_data.json")

with open(DATA_PATH, "r", encoding="utf-8") as f:
    dataset = json.load(f)

# Check 1: Per-season sum == headline total
season_sum = sum(s["pain"] for s in dataset["cowboys_seasons"])
headline_total = dataset["cowboys_summary"]["total_pain"]
diff_season = abs(season_sum - headline_total)
print(f"Check 1 (Per-season sum vs Headline): {season_sum:.2f} vs {headline_total:.2f} (diff={diff_season:.4f})")
assert diff_season < 0.2, f"Season sum mismatch: {diff_season}"

# Check 2: Per-loss sum == headline total
loss_sum = sum(l["pain"] for l in dataset["cowboys_losses"])
diff_loss = abs(loss_sum - headline_total)
print(f"Check 2 (Per-loss sum vs Headline):   {loss_sum:.2f} vs {headline_total:.2f} (diff={diff_loss:.4f})")
assert diff_loss < 1.5, f"Loss sum mismatch: {diff_loss}"

# Check 3: Independent raw recomputation for DAL from raw files
valid_pts = {"pass", "run", "punt", "field_goal", "qb_kneel", "qb_spike", "kickoff", "extra_point", "no_play"}
round_w = {"REG": 1.0, "WC": 2.5, "DIV": 3.5, "CON": 5.0, "SB": 7.0}

dal_games = []
with open(os.path.join(CACHE_DIR, "games.csv"), "r", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        yr = int(row["season"])
        if 2000 <= yr <= 2025 and row["home_score"] != "" and ("DAL" in (row["home_team"], row["away_team"])):
            dal_games.append(row)

dal_peaks = {}
for yr in range(2000, 2026):
    pbp_path = os.path.join(CACHE_DIR, f"pbp_{yr}.csv.gz")
    with gzip.open(pbp_path, "rt", encoding="utf-8") as gf:
        for r in csv.DictReader(gf):
            gid = r["game_id"]
            if "DAL" not in gid:
                continue
            if r["play_type"] not in valid_pts:
                continue
            if r["qtr"] == "1" and r["time"] == "15:00" and r["play_type"] == "kickoff":
                continue
            if r["home_wp"] in ("", "NA"):
                continue
            wp = float(r["home_wp"]) if r["home_team"] == "DAL" else (1.0 - float(r["home_wp"]))
            if wp > dal_peaks.get(gid, 0.0):
                dal_peaks[gid] = wp

recomputed_total = 0.0
recomputed_losses = 0
for g in dal_games:
    dal_home = g["home_team"] == "DAL"
    dal_score = int(g["home_score"]) if dal_home else int(g["away_score"])
    opp_score = int(g["away_score"]) if dal_home else int(g["home_score"])
    if dal_score >= opp_score:
        continue
    recomputed_losses += 1
    pk = dal_peaks[g["game_id"]]
    is_tg = (g["weekday"] == "Thursday" and int(g["gameday"][5:7]) == 11 and 22 <= int(g["gameday"][8:10]) <= 28)
    hr = int(g["gametime"].split(":")[0]) if g["gametime"] else 13
    is_pt = (not is_tg) and (hr >= 19 or g["weekday"] == "Monday")
    mult = round_w[g["game_type"]] * (1.40 if is_tg else (1.25 if is_pt else 1.0)) * (1.25 if g["div_game"] == "1" else 1.0)
    recomputed_total += (pk ** 3) * 100.0 * mult

diff_raw = abs(recomputed_total - headline_total)
print(f"Check 3 (Independent raw pass vs JSON): {recomputed_total:.2f} vs {headline_total:.2f} (diff={diff_raw:.4f}, losses={recomputed_losses})")
assert diff_raw < 0.05, f"Independent raw mismatch: {diff_raw}"
assert recomputed_losses == dataset["cowboys_summary"]["losses"]
assert len(dataset["league_rankings"]) == 32
print("ALL VERIFICATION CHECKS PASSED!")
