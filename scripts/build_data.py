#!/usr/bin/env python3
"""
Build reproducible NFL Suffering Index dataset (2000-2025) from official nflverse data.

Sources:
1. Games, spreads, scores, primetime & division flags:
   https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv
2. Play-by-play win probability & play events (seasons 2000-2025):
   https://github.com/nflverse/nflverse-data/releases/download/pbp/play_by_play_{season}.csv.gz
"""

import csv
import gzip
import json
import math
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.environ.get("NFLVERSE_CACHE_DIR", "/tmp/nflverse_cache")
OUT_PATH = os.path.join(ROOT, "src", "data", "suffering_data.json")

GAMES_URL = "https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv"
PBP_URL_TMPL = "https://github.com/nflverse/nflverse-data/releases/download/pbp/play_by_play_{season}.csv.gz"

SEASONS = list(range(2000, 2026))
VALID_PLAY_TYPES = {
    "pass", "run", "punt", "field_goal", "qb_kneel",
    "qb_spike", "kickoff", "extra_point", "no_play"
}

TEAM_META = {
    "ARI": {"name": "Arizona Cardinals", "conf": "NFC", "div": "NFC West", "last_sb_win": None, "last_sb_app": 2008, "last_ccg": 2015, "last_title": 1947},
    "ATL": {"name": "Atlanta Falcons", "conf": "NFC", "div": "NFC South", "last_sb_win": None, "last_sb_app": 2016, "last_ccg": 2016, "last_title": None},
    "BAL": {"name": "Baltimore Ravens", "conf": "AFC", "div": "AFC North", "last_sb_win": 2012, "last_sb_app": 2012, "last_ccg": 2023, "last_title": 2012},
    "BUF": {"name": "Buffalo Bills", "conf": "AFC", "div": "AFC East", "last_sb_win": None, "last_sb_app": 1993, "last_ccg": 2024, "last_title": 1965},
    "CAR": {"name": "Carolina Panthers", "conf": "NFC", "div": "NFC South", "last_sb_win": None, "last_sb_app": 2015, "last_ccg": 2015, "last_title": None},
    "CHI": {"name": "Chicago Bears", "conf": "NFC", "div": "NFC North", "last_sb_win": 1985, "last_sb_app": 2006, "last_ccg": 2010, "last_title": 1985},
    "CIN": {"name": "Cincinnati Bengals", "conf": "AFC", "div": "AFC North", "last_sb_win": None, "last_sb_app": 2021, "last_ccg": 2022, "last_title": None},
    "CLE": {"name": "Cleveland Browns", "conf": "AFC", "div": "AFC North", "last_sb_win": None, "last_sb_app": None, "last_ccg": 1989, "last_title": 1964},
    "DAL": {"name": "Dallas Cowboys", "conf": "NFC", "div": "NFC East", "last_sb_win": 1995, "last_sb_app": 1995, "last_ccg": 1995, "last_title": 1995},
    "DEN": {"name": "Denver Broncos", "conf": "AFC", "div": "AFC West", "last_sb_win": 2015, "last_sb_app": 2015, "last_ccg": 2025, "last_title": 2015},
    "DET": {"name": "Detroit Lions", "conf": "NFC", "div": "NFC North", "last_sb_win": None, "last_sb_app": None, "last_ccg": 2023, "last_title": 1957},
    "GB":  {"name": "Green Bay Packers", "conf": "NFC", "div": "NFC North", "last_sb_win": 2010, "last_sb_app": 2010, "last_ccg": 2020, "last_title": 2010},
    "HOU": {"name": "Houston Texans", "conf": "AFC", "div": "AFC South", "last_sb_win": None, "last_sb_app": None, "last_ccg": None, "last_title": None},
    "IND": {"name": "Indianapolis Colts", "conf": "AFC", "div": "AFC South", "last_sb_win": 2006, "last_sb_app": 2009, "last_ccg": 2014, "last_title": 2006},
    "JAX": {"name": "Jacksonville Jaguars", "conf": "AFC", "div": "AFC South", "last_sb_win": None, "last_sb_app": None, "last_ccg": 2017, "last_title": None},
    "KC":  {"name": "Kansas City Chiefs", "conf": "AFC", "div": "AFC West", "last_sb_win": 2023, "last_sb_app": 2024, "last_ccg": 2024, "last_title": 2023},
    "LA":  {"name": "Los Angeles Rams", "conf": "NFC", "div": "NFC West", "last_sb_win": 2021, "last_sb_app": 2021, "last_ccg": 2025, "last_title": 2021},
    "LAC": {"name": "Los Angeles Chargers", "conf": "AFC", "div": "AFC West", "last_sb_win": None, "last_sb_app": 1994, "last_ccg": 2007, "last_title": 1963},
    "LV":  {"name": "Las Vegas Raiders", "conf": "AFC", "div": "AFC West", "last_sb_win": 1983, "last_sb_app": 2002, "last_ccg": 2002, "last_title": 1983},
    "MIA": {"name": "Miami Dolphins", "conf": "AFC", "div": "AFC East", "last_sb_win": 1973, "last_sb_app": 1984, "last_ccg": 1992, "last_title": 1973},
    "MIN": {"name": "Minnesota Vikings", "conf": "NFC", "div": "NFC North", "last_sb_win": None, "last_sb_app": 1976, "last_ccg": 2017, "last_title": 1969},
    "NE":  {"name": "New England Patriots", "conf": "AFC", "div": "AFC East", "last_sb_win": 2018, "last_sb_app": 2025, "last_ccg": 2025, "last_title": 2018},
    "NO":  {"name": "New Orleans Saints", "conf": "NFC", "div": "NFC South", "last_sb_win": 2009, "last_sb_app": 2009, "last_ccg": 2018, "last_title": 2009},
    "NYG": {"name": "New York Giants", "conf": "NFC", "div": "NFC East", "last_sb_win": 2011, "last_sb_app": 2011, "last_ccg": 2011, "last_title": 2011},
    "NYJ": {"name": "New York Jets", "conf": "AFC", "div": "AFC East", "last_sb_win": 1968, "last_sb_app": 1968, "last_ccg": 2010, "last_title": 1968},
    "PHI": {"name": "Philadelphia Eagles", "conf": "NFC", "div": "NFC East", "last_sb_win": 2024, "last_sb_app": 2024, "last_ccg": 2024, "last_title": 2024},
    "PIT": {"name": "Pittsburgh Steelers", "conf": "AFC", "div": "AFC North", "last_sb_win": 2008, "last_sb_app": 2010, "last_ccg": 2016, "last_title": 2008},
    "SEA": {"name": "Seattle Seahawks", "conf": "NFC", "div": "NFC West", "last_sb_win": 2025, "last_sb_app": 2025, "last_ccg": 2025, "last_title": 2025},
    "SF":  {"name": "San Francisco 49ers", "conf": "NFC", "div": "NFC West", "last_sb_win": 1994, "last_sb_app": 2023, "last_ccg": 2023, "last_title": 1994},
    "TB":  {"name": "Tampa Bay Buccaneers", "conf": "NFC", "div": "NFC South", "last_sb_win": 2020, "last_sb_app": 2020, "last_ccg": 2020, "last_title": 2020},
    "TEN": {"name": "Tennessee Titans", "conf": "AFC", "div": "AFC South", "last_sb_win": None, "last_sb_app": 1999, "last_ccg": 2019, "last_title": 1961},
    "WAS": {"name": "Washington Commanders", "conf": "NFC", "div": "NFC East", "last_sb_win": 1991, "last_sb_app": 1991, "last_ccg": 2024, "last_title": 1991},
}

ANATOMY_GAMES = {
    "2006_18_DAL_SEA": {
        "title": "The Botched Hold",
        "subtitle": "2006 NFC Wild Card · Jan 6, 2007 · Dallas 20 at Seattle 21",
        "summary": "After rallying back from a safety and driving to Seattle's 2-yard line with 1:19 remaining, Tony Romo fumbled the snap on a 19-yard chip-shot field goal, plunging Cowboys win probability by 46.3 percentage points in a single play.",
        "milestones": [
            {"play_id": 2525, "label": "3rd Quarter Surge: Miles Austin 93-yd kickoff return TD puts Dallas up 17-13"},
            {"play_id": 3473, "label": "Peak Hope (84.1%): Dallas leads 20-15 before Terry Glenn fumbles in own endzone for a safety"},
            {"play_id": 3684, "label": "Seattle TD (20-21): Jerramy Stevens 37-yd TD flips game; Dallas drops to 39.1%"},
            {"play_id": 3834, "label": "Julius Jones 35-yd burst to SEA 11 lifts Dallas back to 70.5%"},
            {"play_id": 3991, "label": "The Botched Snap (1:19 Q4): Romo loses handle on 19-yd FG; WP plunges 65.8% to 19.5%"},
            {"play_id": 4232, "label": "Final Hail Mary from midfield incomplete at 0:02 (38.4% to 0.0%)"},
        ]
    },
    "2013_15_GB_DAL": {
        "title": "The 26–3 Halftime Mirage",
        "subtitle": "2013 Week 15 · Dec 15, 2013 · Green Bay 37 at Dallas 36",
        "summary": "Up 26-3 at halftime and 29-10 late in the third quarter with a 97.2% win probability against backup QB Matt Flynn, Dallas surrendered five consecutive second-half touchdown drives and threw two late interceptions.",
        "milestones": [
            {"play_id": 2116, "label": "Halftime Cushion (93.0%): Dallas marches to a 26-3 halftime lead"},
            {"play_id": 2994, "label": "Peak Hope (97.2%): Dallas leads 29-10 with 3:52 left in the 3rd quarter"},
            {"play_id": 3834, "label": "Dez Bryant TD + PAT (7:55 Q4): Dallas still commands a 36-24 lead (95.3% WP)"},
            {"play_id": 4294, "label": "Romo 1st INT (2:58 Q4): Sam Shields pick flips momentum; WP drops to 74.0%"},
            {"play_id": 4562, "label": "Eddie Lacy 1-yd TD (1:31 Q4): Packers take 37-36 lead; Dallas clings to 51.7%"},
            {"play_id": 4626, "label": "Romo 2nd INT seals the historic collapse (12.7%)"},
        ]
    },
    "2014_19_DAL_GB": {
        "title": "The Overturned Catch",
        "subtitle": "2014 NFC Divisional · Jan 11, 2015 · Dallas 21 at Green Bay 26",
        "summary": "Dallas reached 80.5% win probability in the third quarter on a 12-4 season, then saw Dez Bryant's 31-yard 4th-and-2 catch at the Green Bay 1-yard line overturned with 4:42 remaining.",
        "milestones": [
            {"play_id": 1668, "label": "First-Half Control (78.0%): Dallas leads 14-7 driving before halftime"},
            {"play_id": 2820, "label": "Peak Hope (80.5%): DeMarco Murray 1-yd TD puts Dallas ahead 21-13 in Q3"},
            {"play_id": 3004, "label": "Davante Adams 46-yd TD cuts the Cowboys lead to 21-20"},
            {"play_id": 3391, "label": "Richard Rodgers 13-yd TD gives Green Bay a 26-21 lead (9:10 Q4)"},
            {"play_id": 3578, "label": "4th & 2 at GB 32 (4:42 Q4): Dez Bryant 31-yd catch reversed to incomplete (21.9%)"},
            {"play_id": 3830, "label": "Randall Cobb 12-yd conversion at 2:00 ends Dallas's season (5.3%)"},
        ]
    }
}

def norm_team(t):
    return {"OAK": "LV", "SD": "LAC", "STL": "LA"}.get(t, t)

def norm_cdf(x):
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

def is_thanksgiving(g):
    if g["weekday"] != "Thursday":
        return False
    m = int(g["gameday"][5:7])
    d = int(g["gameday"][8:10])
    return m == 11 and 22 <= d <= 28

def is_primetime(g):
    if is_thanksgiving(g):
        return False
    hr = int(g["gametime"].split(":")[0]) if g["gametime"] else 13
    if hr >= 19:
        return True
    if g["weekday"] == "Monday":
        return True
    return False

def stakes_multiplier(g):
    gt = g["game_type"]
    base = {"REG": 1.0, "WC": 2.5, "DIV": 3.5, "CON": 5.0, "SB": 7.0}[gt]
    window = 1.40 if is_thanksgiving(g) else (1.25 if is_primetime(g) else 1.0)
    div = 1.25 if g["div_game"] == "1" else 1.0
    return base * window * div

def ensure_data():
    os.makedirs(CACHE_DIR, exist_ok=True)
    games_path = os.path.join(CACHE_DIR, "games.csv")
    if not os.path.exists(games_path):
        print("Downloading games.csv...")
        urllib.request.urlretrieve(GAMES_URL, games_path)

    def fetch_pbp(yr):
        p = os.path.join(CACHE_DIR, f"pbp_{yr}.csv.gz")
        if not os.path.exists(p):
            print(f"Downloading play_by_play_{yr}.csv.gz...")
            urllib.request.urlretrieve(PBP_URL_TMPL.format(season=yr), p)
        return p

    with ThreadPoolExecutor(max_workers=4) as ex:
        list(ex.map(fetch_pbp, SEASONS))

def parse_pbp_season(yr):
    p = os.path.join(CACHE_DIR, f"pbp_{yr}.csv.gz")
    stats = {}
    anatomy_curves = {}
    with gzip.open(p, "rt", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            gid = r["game_id"]
            if gid not in stats:
                stats[gid] = {
                    "max_h": 0.0,
                    "max_a": 0.0,
                    "max_h_q4": 0.0,
                    "max_a_q4": 0.0,
                    "hope_area_h": 0.0,
                    "hope_area_a": 0.0,
                    "valid_plays": 0,
                    "h_led": False,
                    "a_led": False,
                    "h_max_lead": 0,
                    "a_max_lead": 0,
                    "peak_h_meta": None,
                    "peak_a_meta": None,
                }
            s = stats[gid]
            ths = int(r["total_home_score"]) if r["total_home_score"] not in ("", "NA") else 0
            tas = int(r["total_away_score"]) if r["total_away_score"] not in ("", "NA") else 0
            if ths > tas:
                s["h_led"] = True
                if ths - tas > s["h_max_lead"]:
                    s["h_max_lead"] = ths - tas
            elif tas > ths:
                s["a_led"] = True
                if tas - ths > s["a_max_lead"]:
                    s["a_max_lead"] = tas - ths

            pt = r["play_type"]
            if pt not in VALID_PLAY_TYPES:
                continue
            if r["qtr"] == "1" and r["time"] == "15:00" and pt == "kickoff":
                continue
            v = r["home_wp"]
            if v in ("", "NA"):
                continue
            hwp = float(v)
            awp = 1.0 - hwp
            qtr = int(r["qtr"]) if r["qtr"] not in ("", "NA") else 1
            s["valid_plays"] += 1

            if hwp > s["max_h"]:
                s["max_h"] = hwp
                s["peak_h_meta"] = {"qtr": qtr, "time": r["time"], "score": f"{ths}-{tas}"}
            if awp > s["max_a"]:
                s["max_a"] = awp
                s["peak_a_meta"] = {"qtr": qtr, "time": r["time"], "score": f"{tas}-{ths}"}
            if qtr >= 4:
                if hwp > s["max_h_q4"]:
                    s["max_h_q4"] = hwp
                if awp > s["max_a_q4"]:
                    s["max_a_q4"] = awp
            if hwp > 0.50:
                s["hope_area_h"] += (hwp - 0.50)
            if awp > 0.50:
                s["hope_area_a"] += (awp - 0.50)

            if gid in ANATOMY_GAMES:
                dal_home = r["home_team"] == "DAL"
                dal_wp = hwp if dal_home else awp
                dal_score = ths if dal_home else tas
                opp_score = tas if dal_home else ths
                gsr = int(r["game_seconds_remaining"]) if r["game_seconds_remaining"] not in ("", "NA") else 0
                anatomy_curves.setdefault(gid, []).append({
                    "play_id": int(r["play_id"]),
                    "qtr": qtr,
                    "time": r["time"],
                    "elapsed_sec": 3600 - gsr if qtr <= 4 else 3600 + (600 - gsr),
                    "dal_wp": round(dal_wp, 4),
                    "dal_score": dal_score,
                    "opp_score": opp_score,
                    "play_type": pt,
                    "desc": r["desc"],
                })
    return stats, anatomy_curves

def build():
    ensure_data()
    with open(os.path.join(CACHE_DIR, "games.csv"), "r", encoding="utf-8") as f:
        games = [
            r for r in csv.DictReader(f)
            if 2000 <= int(r["season"]) <= 2025 and r["home_score"] != "" and r["away_score"] != ""
        ]

    pbp_stats = {}
    anatomy_raw = {}
    with ThreadPoolExecutor(max_workers=6) as ex:
        for st, ac in ex.map(parse_pbp_season, SEASONS):
            pbp_stats.update(st)
            anatomy_raw.update(ac)

    teams = {}
    for abbr, meta in TEAM_META.items():
        teams[abbr] = {
            "abbr": abbr,
            "name": meta["name"],
            "conf": meta["conf"],
            "div": meta["div"],
            "last_sb_win": meta["last_sb_win"],
            "last_sb_app": meta["last_sb_app"],
            "last_ccg": meta["last_ccg"],
            "last_title": meta["last_title"],
            "total_pain": 0.0,
            "false_hope_score": 0.0,
            "wins": 0,
            "losses": 0,
            "ties": 0,
            "reg_wins": 0.0,
            "reg_losses": 0,
            "reg_ties": 0,
            "reg_implied_wins": 0.0,
            "po_wins": 0,
            "po_losses": 0,
            "po_led_losses": 0,
            "po_one_score_losses": 0,
            "po_fav_losses": 0,
            "collapses_90": 0,
            "collapses_80": 0,
            "collapses_75": 0,
            "tg_losses": 0,
            "pt_losses": 0,
            "div_losses": 0,
            "ccg_apps_00_25": 0,
            "sb_apps_00_25": 0,
            "sb_wins_00_25": 0,
            "seasons": {s: {"wins": 0.0, "losses": 0, "ties": 0, "implied_wins": 0.0, "pain": 0.0, "false_hope": 0.0, "po_result": "Missed", "po_losses": 0} for s in SEASONS},
            "_ccg_seasons": set(),
            "_po_seasons": set(),
        }

    dal_losses = []
    dal_season_top_loss = {}

    for g in games:
        gid = g["game_id"]
        season = int(g["season"])
        gt = g["game_type"]
        ht = norm_team(g["home_team"])
        at = norm_team(g["away_team"])
        hs = int(g["home_score"])
        as_ = int(g["away_score"])
        sp = float(g["spread_line"])
        home_imp = norm_cdf(sp / 13.45)
        away_imp = 1.0 - home_imp

        p = pbp_stats.get(gid)
        if p and p["valid_plays"] > 0:
            hp, ap = p["max_h"], p["max_a"]
            hq4, aq4 = p["max_h_q4"], p["max_a_q4"]
            h_ha = p["hope_area_h"] / p["valid_plays"]
            a_ha = p["hope_area_a"] / p["valid_plays"]
            h_led, a_led = p["h_led"], p["a_led"]
            h_ml, a_ml = p["h_max_lead"], p["a_max_lead"]
            h_pm, a_pm = p["peak_h_meta"], p["peak_a_meta"]
        else:
            hp, ap = home_imp, away_imp
            hq4, aq4 = home_imp, away_imp
            h_ha, a_ha = max(0.0, home_imp - 0.5), max(0.0, away_imp - 0.5)
            h_led, a_led = (hs > as_), (as_ > hs)
            h_ml, a_ml = max(0, hs - as_), max(0, as_ - hs)
            h_pm, a_pm = None, None

        tg = is_thanksgiving(g)
        pt = is_primetime(g)
        div_flag = g["div_game"] == "1"
        mult = stakes_multiplier(g)

        for team, opp, is_home, ts, os_, imp, pk, pq4, ha, led, ml, pmeta in [
            (ht, at, True, hs, as_, home_imp, hp, hq4, h_ha, h_led, h_ml, h_pm),
            (at, ht, False, as_, hs, away_imp, ap, aq4, a_ha, a_led, a_ml, a_pm),
        ]:
            t = teams[team]
            sz = t["seasons"][season]
            if gt == "REG":
                t["reg_implied_wins"] += imp
                sz["implied_wins"] += imp
                if ts > os_:
                    t["reg_wins"] += 1.0
                    sz["wins"] += 1.0
                elif ts == os_:
                    t["reg_wins"] += 0.5
                    t["reg_ties"] += 1
                    sz["wins"] += 0.5
                    sz["ties"] += 1
                else:
                    t["reg_losses"] += 1
                    sz["losses"] += 1
            else:
                t["_po_seasons"].add(season)
                if gt == "CON":
                    if season not in t["_ccg_seasons"]:
                        t["ccg_apps_00_25"] += 1
                        t["_ccg_seasons"].add(season)
                elif gt == "SB":
                    t["sb_apps_00_25"] += 1
                    if ts > os_:
                        t["sb_wins_00_25"] += 1

                if ts > os_:
                    t["po_wins"] += 1
                    if gt == "SB":
                        sz["po_result"] = "Won Super Bowl"
                else:
                    t["po_losses"] += 1
                    sz["po_losses"] += 1
                    if gt == "WC": sz["po_result"] = "Wild Card"
                    elif gt == "DIV": sz["po_result"] = "Divisional"
                    elif gt == "CON": sz["po_result"] = "Conf. Champ"
                    elif gt == "SB": sz["po_result"] = "Lost Super Bowl"

            if ts > os_:
                t["wins"] += 1
            elif ts == os_:
                t["ties"] += 1
            else:
                t["losses"] += 1
                pain = (pk ** 3) * 100.0 * mult
                fh = ha * 100.0 * mult
                t["total_pain"] += pain
                t["false_hope_score"] += fh
                sz["pain"] += pain
                sz["false_hope"] += fh

                if pk >= 0.90: t["collapses_90"] += 1
                if pk >= 0.80: t["collapses_80"] += 1
                if pk >= 0.75: t["collapses_75"] += 1
                if tg: t["tg_losses"] += 1
                if pt: t["pt_losses"] += 1
                if div_flag: t["div_losses"] += 1
                if gt != "REG":
                    if led: t["po_led_losses"] += 1
                    if abs(ts - os_) <= 8: t["po_one_score_losses"] += 1
                    if imp > 0.50: t["po_fav_losses"] += 1

                if team == "DAL":
                    loss_obj = {
                        "game_id": gid,
                        "season": season,
                        "week": int(g["week"]),
                        "gameday": g["gameday"],
                        "gametime": g["gametime"],
                        "weekday": g["weekday"],
                        "game_type": gt,
                        "opp": opp,
                        "opp_name": TEAM_META[opp]["name"],
                        "home": is_home,
                        "dal_score": ts,
                        "opp_score": os_,
                        "margin": ts - os_,
                        "peak_wp": round(pk, 4),
                        "peak_wp_q4": round(pq4, 4),
                        "pregame_wp": round(imp, 4),
                        "spread_for_dal": round(sp if is_home else -sp, 1),
                        "stakes_mult": round(mult, 4),
                        "pain": round(pain, 2),
                        "false_hope": round(fh, 2),
                        "thanksgiving": tg,
                        "primetime": pt,
                        "div_game": div_flag,
                        "led": led,
                        "max_lead": ml,
                        "peak_meta": pmeta,
                    }
                    dal_losses.append(loss_obj)
                    if season not in dal_season_top_loss or pain > dal_season_top_loss[season]["pain"]:
                        dal_season_top_loss[season] = loss_obj

    # Finalize league table
    league_rows = []
    for abbr, t in teams.items():
        # HOU didn't exist 2000-2001
        active_seasons = [s for s in SEASONS if not (abbr == "HOU" and s < 2002)]
        ten_win_seasons = sum(1 for s in active_seasons if t["seasons"][s]["wins"] >= 10)
        ten_win_no_ccg = sum(1 for s in active_seasons if t["seasons"][s]["wins"] >= 10 and s not in t["_ccg_seasons"])
        ccg_drought = 2025 - t["last_ccg"] if t["last_ccg"] else len(active_seasons)
        sb_app_drought = 2025 - t["last_sb_app"] if t["last_sb_app"] else (60 if abbr != "HOU" else 24)
        sb_win_drought = 2025 - t["last_sb_win"] if t["last_sb_win"] else (60 if abbr != "HOU" else 24)

        league_rows.append({
            "abbr": abbr,
            "name": t["name"],
            "conf": t["conf"],
            "div": t["div"],
            "total_pain": round(t["total_pain"], 2),
            "avg_pain_per_loss": round(t["total_pain"] / t["losses"], 2),
            "false_hope_score": round(t["false_hope_score"], 2),
            "wins": t["wins"],
            "losses": t["losses"],
            "ties": t["ties"],
            "reg_wins": round(t["reg_wins"], 1),
            "reg_implied_wins": round(t["reg_implied_wins"], 2),
            "expectations_gap": round(t["reg_wins"] - t["reg_implied_wins"], 2),
            "po_wins": t["po_wins"],
            "po_losses": t["po_losses"],
            "po_led_losses": t["po_led_losses"],
            "po_one_score_losses": t["po_one_score_losses"],
            "po_fav_losses": t["po_fav_losses"],
            "collapses_90": t["collapses_90"],
            "collapses_80": t["collapses_80"],
            "collapses_75": t["collapses_75"],
            "tg_losses": t["tg_losses"],
            "pt_losses": t["pt_losses"],
            "ccg_apps_00_25": t["ccg_apps_00_25"],
            "sb_apps_00_25": t["sb_apps_00_25"],
            "sb_wins_00_25": t["sb_wins_00_25"],
            "ten_win_seasons": ten_win_seasons,
            "ten_win_no_ccg": ten_win_no_ccg,
            "last_ccg": t["last_ccg"],
            "last_sb_app": t["last_sb_app"],
            "last_sb_win": t["last_sb_win"],
            "ccg_drought_seasons": ccg_drought,
            "sb_app_drought_seasons": sb_app_drought,
            "sb_win_drought_seasons": sb_win_drought,
        })

    league_rows.sort(key=lambda r: (-r["total_pain"], r["abbr"]))
    for idx, row in enumerate(league_rows, 1):
        row["pain_rank"] = idx

    for idx, row in enumerate(sorted(league_rows, key=lambda r: (-r["avg_pain_per_loss"], r["abbr"])), 1):
        row["avg_pain_rank"] = idx

    for idx, row in enumerate(sorted(league_rows, key=lambda r: (-r["ten_win_no_ccg"], r["ccg_apps_00_25"], -r["total_pain"])), 1):
        row["false_hope_rank"] = idx

    dal = teams["DAL"]
    dal_seasons = []
    for s in SEASONS:
        sz = dal["seasons"][s]
        top_l = dal_season_top_loss.get(s)
        dal_seasons.append({
            "season": s,
            "wins": int(sz["wins"]) if sz["wins"].is_integer() else sz["wins"],
            "losses": sz["losses"],
            "ties": sz["ties"],
            "implied_wins": round(sz["implied_wins"], 2),
            "expectations_gap": round(sz["wins"] - sz["implied_wins"], 2),
            "pain": round(sz["pain"], 2),
            "false_hope": round(sz["false_hope"], 2),
            "po_result": sz["po_result"],
            "po_losses": sz["po_losses"],
            "top_loss": {
                "game_id": top_l["game_id"],
                "opp": top_l["opp"],
                "gameday": top_l["gameday"],
                "score": f"{top_l['dal_score']}-{top_l['opp_score']}",
                "peak_wp": top_l["peak_wp"],
                "pain": top_l["pain"],
                "game_type": top_l["game_type"],
            } if top_l else None
        })

    dal_losses.sort(key=lambda x: (-x["pain"], x["gameday"]))

    # Format anatomy curves (attach milestone markers)
    anatomy_out = {}
    for gid, meta in ANATOMY_GAMES.items():
        plays = sorted(anatomy_raw[gid], key=lambda x: x["play_id"])
        # Match milestones by exact play_id or nearest play_id
        play_ids = [p["play_id"] for p in plays]
        milestones = []
        for m in meta["milestones"]:
            target = min(plays, key=lambda p: abs(p["play_id"] - m["play_id"]))
            milestones.append({
                "play_id": target["play_id"],
                "qtr": target["qtr"],
                "time": target["time"],
                "elapsed_sec": target["elapsed_sec"],
                "dal_wp": target["dal_wp"],
                "score": f"{target['dal_score']}-{target['opp_score']}",
                "label": m["label"],
                "desc": target["desc"],
            })
        anatomy_out[gid] = {
            "game_id": gid,
            "title": meta["title"],
            "subtitle": meta["subtitle"],
            "summary": meta["summary"],
            "peak_wp": max(p["dal_wp"] for p in plays),
            "milestones": milestones,
            "plays": [
                {
                    "id": p["play_id"],
                    "qtr": p["qtr"],
                    "t": p["time"],
                    "x": p["elapsed_sec"],
                    "wp": p["dal_wp"],
                    "s": f"{p['dal_score']}-{p['opp_score']}",
                    "pt": p["play_type"],
                    "d": p["desc"][:140],
                }
                for p in plays
            ]
        }

    # Cross-sport drought comparison (verified historical championship droughts as of 2026)
    cross_sport = [
        {"league": "MLB", "team": "Cleveland Guardians", "last_title": 1948, "seasons_drought": 78, "note": "Last World Series title in 1948; 3 WS losses since (1954, 1997, 2016)"},
        {"league": "NBA", "team": "Sacramento Kings", "last_title": 1951, "seasons_drought": 75, "note": "Last NBA title in 1951 as Rochester Royals; 0 Finals since moving"},
        {"league": "NFL", "team": "Detroit Lions", "last_title": 1957, "seasons_drought": 69, "note": "Last NFL championship in 1957; 0 Super Bowl appearances"},
        {"league": "NHL", "team": "Toronto Maple Leafs", "last_title": 1967, "seasons_drought": 59, "note": "Last Stanley Cup in 1967; perennial regular-season contender with repeated early playoff exits"},
        {"league": "NFL", "team": "Dallas Cowboys", "last_title": 1995, "seasons_drought": 30, "note": "Last Super Bowl & NFC Championship in Jan 1996 (1995 season); 9 ten-win seasons without reaching a title game"},
    ]

    dal_row = next(r for r in league_rows if r["abbr"] == "DAL")
    out = {
        "meta": {
            "seasons_range": "2000-2025",
            "games_analyzed": len(games),
            "pbp_games_matched": sum(1 for g in games if g["game_id"] in pbp_stats),
            "sources": [
                {"name": "nflverse games.csv", "url": GAMES_URL},
                {"name": "nflverse play-by-play releases (tag: pbp)", "url": "https://github.com/nflverse/nflverse-data/releases/tag/pbp"},
                {"name": "Cross-sport championship drought reference table \u2014 compiled in scripts/build_data.py from the official championship records of MLB, NBA, NFL and NHL", "url": "https://github.com/muiz270899/dallas-misery-index/blob/main/scripts/build_data.py"},
            ],
        },
        "cowboys_summary": dal_row,
        "cowboys_seasons": dal_seasons,
        "cowboys_losses": dal_losses,
        "anatomy": anatomy_out,
        "league_rankings": league_rows,
        "cross_sport_droughts": cross_sport,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"Wrote {OUT_PATH} ({os.path.getsize(OUT_PATH)/1024:.1f} KB)")
    print(f"DAL headline pain: {dal_row['total_pain']:.2f} | Rank: #{dal_row['pain_rank']} of 32 | Avg Pain/Loss: {dal_row['avg_pain_per_loss']:.2f} (#{dal_row['avg_pain_rank']}) | 10W w/o CCG: {dal_row['ten_win_no_ccg']}")

if __name__ == "__main__":
    build()
