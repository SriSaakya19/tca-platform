
import csv
import json
from pathlib import Path
from collections import defaultdict, Counter

# ============================================================
# TCA CRICKET INTELLIGENCE — IPL STATISTICS ENGINE
# Source: Cricsheet IPL JSON
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "ipl"
OUTPUT_DIR = BASE_DIR / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

BOWLER_CREDITED_DISMISSALS = {
    "bowled",
    "caught",
    "caught and bowled",
    "lbw",
    "stumped",
    "hit wicket",
}

NON_DISMISSALS = {"retired hurt"}

# ------------------------------------------------------------
# DATA CONTAINERS
# ------------------------------------------------------------

batting = defaultdict(lambda: {
    "runs": 0,
    "balls_faced": 0,
    "fours": 0,
    "sixes": 0,
    "dismissals": 0,
    "innings": set(),
    "matches": set(),
})

bowling = defaultdict(lambda: {
    "runs_conceded": 0,
    "legal_balls": 0,
    "wickets": 0,
    "innings": set(),
    "matches": set(),
    "dismissal_types": Counter(),
})

innings_records = []
display_names = defaultdict(Counter)
delivery_keys = set()

total_matches = 0
total_deliveries = 0
total_wicket_events = 0
total_runs = 0
total_extras = 0
duplicate_keys = 0
unresolved_players = 0
invalid_files = []
super_over_innings = 0

# ------------------------------------------------------------
# PLAYER IDENTITY
# ------------------------------------------------------------

def resolve_player(name, registry):
    global unresolved_players

    if not name:
        return None

    identifier = registry.get(name)

    if identifier:
        display_names[identifier][name] += 1
        return identifier

    unresolved_players += 1
    fallback_id = "unresolved:" + name
    display_names[fallback_id][name] += 1

    return fallback_id


def get_display_name(player_id):
    names = display_names[player_id]

    if not names:
        return player_id

    return names.most_common(1)[0][0]


# ------------------------------------------------------------
# PROCESS SOURCE FILES
# ------------------------------------------------------------

files = sorted(RAW_DIR.glob("*.json"))

if not files:
    raise FileNotFoundError(
        f"No JSON files found in {RAW_DIR}"
    )

print("=" * 65)
print("TCA CRICKET INTELLIGENCE — IPL STATISTICS ENGINE")
print("=" * 65)
print(f"Source files: {len(files)}")

for file_number, file_path in enumerate(files, start=1):

    try:
        with file_path.open("r", encoding="utf-8") as file:
            match = json.load(file)

        info = match["info"]
        match_id = file_path.stem

        registry = info.get("registry", {}).get("people", {})

        total_matches += 1

        for innings_number, innings_data in enumerate(
            match.get("innings", []), start=1
        ):

            # Super Overs are excluded from standard IPL
            # player and innings statistics.
            if innings_data.get("super_over", False):
                super_over_innings += 1
                continue

            team = innings_data.get("team")
            season = str(info.get("season", "Unknown"))

            innings_id = (
                match_id,
                innings_number,
            )

            innings_runs = 0
            innings_extras = 0
            innings_legal_balls = 0
            innings_wickets = 0

            innings_batters = set()
            innings_bowlers = set()

            for over_index, over in enumerate(
                innings_data.get("overs", [])
            ):

                over_number = over.get("over", over_index)

                for ball_index, delivery in enumerate(
                    over.get("deliveries", [])
                ):

                    total_deliveries += 1

                    key = (
                        match_id,
                        innings_number,
                        over_number,
                        ball_index,
                    )

                    if key in delivery_keys:
                        duplicate_keys += 1
                    else:
                        delivery_keys.add(key)

                    batter_name = delivery.get("batter")
                    non_striker_name = delivery.get("non_striker")
                    bowler_name = delivery.get("bowler")

                    batter_id = resolve_player(
                        batter_name, registry
                    )
                    non_striker_id = resolve_player(
                        non_striker_name, registry
                    )
                    bowler_id = resolve_player(
                        bowler_name, registry
                    )

                    runs = delivery.get("runs", {})
                    extras = delivery.get("extras", {})

                    batter_runs = int(runs.get("batter", 0))
                    extras_runs = int(runs.get("extras", 0))
                    delivery_total = int(runs.get("total", 0))

                    # ------------------------------------------------
                    # TEAM INNINGS TOTALS
                    # ------------------------------------------------

                    innings_runs += delivery_total
                    innings_extras += extras_runs

                    total_runs += delivery_total
                    total_extras += extras_runs

                    # ------------------------------------------------
                    # EXTRAS AND LEGAL BALLS
                    # ------------------------------------------------

                    is_wide = extras.get("wides", 0) > 0
                    is_no_ball = extras.get("noballs", 0) > 0

                    is_legal_ball = not (is_wide or is_no_ball)

                    if is_legal_ball:
                        innings_legal_balls += 1

                    # ------------------------------------------------
                    # BATTING STATISTICS
                    # ------------------------------------------------

                    innings_batters.add(batter_id)
                    innings_batters.add(non_striker_id)

                    batter_record = batting[batter_id]

                    batter_record["runs"] += batter_runs

                    # A wide does not count as a ball faced.
                    # A no-ball normally does count as faced.
                    if not is_wide:
                        batter_record["balls_faced"] += 1

                    if batter_runs == 4:
                        batter_record["fours"] += 1

                    if batter_runs == 6:
                        batter_record["sixes"] += 1

                    batter_record["innings"].add(innings_id)
                    batter_record["matches"].add(match_id)

                    # ------------------------------------------------
                    # BOWLING STATISTICS
                    # ------------------------------------------------

                    innings_bowlers.add(bowler_id)

                    bowler_record = bowling[bowler_id]

                    # Byes, leg-byes and penalty runs are not
                    # charged to the bowler.
                    bowler_conceded = (
                        delivery_total
                        - int(extras.get("byes", 0))
                        - int(extras.get("legbyes", 0))
                        - int(extras.get("penalty", 0))
                    )

                    bowler_record["runs_conceded"] += bowler_conceded

                    if is_legal_ball:
                        bowler_record["legal_balls"] += 1

                    bowler_record["innings"].add(innings_id)
                    bowler_record["matches"].add(match_id)

                    # ------------------------------------------------
                    # DISMISSALS
                    # ------------------------------------------------

                    for wicket in delivery.get("wickets", []):

                        total_wicket_events += 1

                        kind = str(
                            wicket.get("kind", "unknown")
                        ).lower()

                        player_out = wicket.get("player_out")

                        # Retired hurt is not a dismissal.
                        if kind not in NON_DISMISSALS:
                            innings_wickets += 1

                        if player_out:
                            dismissed_id = resolve_player(
                                player_out, registry
                            )

                            # Record the batting dismissal.
                            if kind not in NON_DISMISSALS:
                                batting[dismissed_id][
                                    "dismissals"
                                ] += 1

                                batting[dismissed_id][
                                    "innings"
                                ].add(innings_id)

                                batting[dismissed_id][
                                    "matches"
                                ].add(match_id)

                        # Only specified dismissal types are
                        # credited to the bowler.
                        if kind in BOWLER_CREDITED_DISMISSALS:
                            bowler_record["wickets"] += 1

                        bowler_record["dismissal_types"][kind] += 1

            # ----------------------------------------------------
            # INNINGS APPEARANCE COUNTS
            # ----------------------------------------------------

            for player_id in innings_batters:
                if player_id:
                    batting[player_id]["innings"].add(innings_id)
                    batting[player_id]["matches"].add(match_id)

            for player_id in innings_bowlers:
                if player_id:
                    bowling[player_id]["innings"].add(innings_id)
                    bowling[player_id]["matches"].add(match_id)

            # ----------------------------------------------------
            # INNINGS RECORD
            # ----------------------------------------------------

            innings_records.append({
                "match_id": match_id,
                "season": season,
                "innings_number": innings_number,
                "team": team,
                "runs": innings_runs,
                "wickets": innings_wickets,
                "legal_balls": innings_legal_balls,
                "overs": round(innings_legal_balls / 6, 3),
                "extras": innings_extras,
            })

    except Exception as error:
        invalid_files.append({
            "file": file_path.name,
            "error": str(error),
        })

    if file_number % 100 == 0:
        print(f"Processed {file_number}/{len(files)} files")


# ============================================================
# BATTING CSV
# ============================================================

batting_fields = [
    "player_id",
    "player",
    "matches",
    "innings",
    "runs",
    "balls_faced",
    "average",
    "strike_rate",
    "fours",
    "sixes",
    "dismissals",
    "not_outs",
]

batting_rows = []

for player_id, record in batting.items():

    innings_count = len(record["innings"])
    dismissals = record["dismissals"]
    not_outs = max(0, innings_count - dismissals)

    average = (
        record["runs"] / dismissals
        if dismissals > 0 else None
    )

    strike_rate = (
        record["runs"] / record["balls_faced"] * 100
        if record["balls_faced"] > 0 else None
    )

    batting_rows.append({
        "player_id": player_id,
        "player": get_display_name(player_id),
        "matches": len(record["matches"]),
        "innings": innings_count,
        "runs": record["runs"],
        "balls_faced": record["balls_faced"],
        "average": round(average, 2) if average is not None else "",
        "strike_rate": round(strike_rate, 2) if strike_rate is not None else "",
        "fours": record["fours"],
        "sixes": record["sixes"],
        "dismissals": dismissals,
        "not_outs": not_outs,
    })

batting_rows.sort(
    key=lambda row: (-row["runs"], row["player"])
)

with (OUTPUT_DIR / "batting.csv").open(
    "w", newline="", encoding="utf-8-sig"
) as file:

    writer = csv.DictWriter(
        file, fieldnames=batting_fields
    )
    writer.writeheader()
    writer.writerows(batting_rows)


# ============================================================
# BOWLING CSV
# ============================================================

bowling_fields = [
    "player_id",
    "player",
    "matches",
    "innings",
    "legal_balls",
    "overs",
    "runs_conceded",
    "wickets",
    "average",
    "economy",
    "strike_rate",
    "dismissal_types",
]

bowling_rows = []

for player_id, record in bowling.items():

    balls = record["legal_balls"]
    wickets = record["wickets"]
    runs_conceded = record["runs_conceded"]

    average = (
        runs_conceded / wickets
        if wickets > 0 else None
    )

    economy = (
        runs_conceded / (balls / 6)
        if balls > 0 else None
    )

    strike_rate = (
        balls / wickets
        if wickets > 0 else None
    )

    bowling_rows.append({
        "player_id": player_id,
        "player": get_display_name(player_id),
        "matches": len(record["matches"]),
        "innings": len(record["innings"]),
        "legal_balls": balls,
        "overs": round(balls / 6, 3),
        "runs_conceded": runs_conceded,
        "wickets": wickets,
        "average": round(average, 2) if average is not None else "",
        "economy": round(economy, 2) if economy is not None else "",
        "strike_rate": round(strike_rate, 2) if strike_rate is not None else "",
        "dismissal_types": json.dumps(
            dict(record["dismissal_types"]),
            ensure_ascii=False
        ),
    })

bowling_rows.sort(
    key=lambda row: (-row["wickets"], row["player"])
)

with (OUTPUT_DIR / "bowling.csv").open(
    "w", newline="", encoding="utf-8-sig"
) as file:

    writer = csv.DictWriter(
        file, fieldnames=bowling_fields
    )
    writer.writeheader()
    writer.writerows(bowling_rows)


# ============================================================
# INNINGS CSV
# ============================================================

innings_fields = [
    "match_id",
    "season",
    "innings_number",
    "team",
    "runs",
    "wickets",
    "legal_balls",
    "overs",
    "extras",
]

with (OUTPUT_DIR / "innings.csv").open(
    "w", newline="", encoding="utf-8-sig"
) as file:

    writer = csv.DictWriter(
        file, fieldnames=innings_fields
    )
    writer.writeheader()
    writer.writerows(innings_records)


# ============================================================
# DATA QUALITY REPORT
# ============================================================

report = {
    "source": "Cricsheet IPL JSON",
    "source_files": len(files),
    "successfully_processed_matches": total_matches - len(invalid_files),
    "invalid_files": len(invalid_files),
    "deliveries_processed": total_deliveries,
    "unique_delivery_keys": len(delivery_keys),
    "duplicate_delivery_keys": duplicate_keys,
    "wicket_events": total_wicket_events,
    "super_over_innings_excluded": super_over_innings,
    "total_runs_from_deliveries": total_runs,
    "total_extras_from_deliveries": total_extras,
    "batting_player_records": len(batting_rows),
    "bowling_player_records": len(bowling_rows),
    "innings_records": len(innings_records),
    "unresolved_player_name_occurrences": unresolved_players,
    "invalid_file_details": invalid_files,
    "bowler_credited_dismissals": sorted(
        BOWLER_CREDITED_DISMISSALS
    ),
    "non_dismissals": sorted(NON_DISMISSALS),
}

with (OUTPUT_DIR / "data_quality.json").open(
    "w", encoding="utf-8"
) as file:
    json.dump(report, file, indent=4, ensure_ascii=False)


# ============================================================
# FINAL OUTPUT
# ============================================================

print("\n" + "=" * 65)
print("TCA IPL PROCESSING SUMMARY")
print("=" * 65)

print(f"Source files: {len(files)}")
print(f"Successfully processed: {total_matches - len(invalid_files)}")
print(f"Invalid files: {len(invalid_files)}")
print(f"Deliveries: {total_deliveries}")
print(f"Unique delivery keys: {len(delivery_keys)}")
print(f"Duplicate keys: {duplicate_keys}")
print(f"Wicket events: {total_wicket_events}")
print(f"Batting player records: {len(batting_rows)}")
print(f"Bowling player records: {len(bowling_rows)}")
print(f"Innings records: {len(innings_records)}")
print(f"Super Over innings excluded: {super_over_innings}")

print("\n--- GENERATED FILES ---")
print(OUTPUT_DIR / "batting.csv")
print(OUTPUT_DIR / "bowling.csv")
print(OUTPUT_DIR / "innings.csv")
print(OUTPUT_DIR / "data_quality.json")

if invalid_files or duplicate_keys:
    print("\nPROCESSING NEEDS REVIEW")
else:
    print("\nPROCESSING COMPLETED — INITIAL CHECKS PASSED")

print("=" * 65)
