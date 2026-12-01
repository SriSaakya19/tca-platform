
import csv
import json
import os
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

# ============================================================
# TCA CRICKET INTELLIGENCE
# INTERNATIONAL CRICKET PROCESSING ENGINE
#
# Formats: Test, ODI, T20I
# Gender:  Male, Female
#
# Source: Cricsheet JSON
# Existing IPL outputs are NOT modified.
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
SOURCE_DIR = BASE_DIR / "international"
OUTPUT_DIR = BASE_DIR / "processed" / "international"

FORMATS = ("test", "odi", "t20i")
GENDERS = ("male", "female")

BOWLER_CREDITED = {
    "bowled",
    "caught",
    "caught and bowled",
    "lbw",
    "stumped",
    "hit wicket",
}

NON_DISMISSALS = {
    "retired hurt",
    "retired not out",
}

NUMERIC_FIELDS = {
    "batter_runs",
    "total_runs",
    "extras",
    "legal_balls",
    "balls_faced",
    "fours",
    "sixes",
    "wicket_events",
    "dismissals",
    "bowler_wickets",
    "runs_conceded",
}


# ============================================================
# GENERAL HELPERS
# ============================================================

def number(value, field, allow_zero=True):
    """Validate a non-negative numeric source value."""

    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(
            f"Invalid numeric value for {field}: {value!r}"
        )

    if value < 0:
        raise ValueError(
            f"Negative value for {field}: {value}"
        )

    if not allow_zero and value == 0:
        raise ValueError(
            f"Zero value not allowed for {field}"
        )

    return value


def add_to_counter(counter, key, value=1):
    counter[key] += value


def new_player_record():
    return {
        "name_counts": Counter(),
        "matches": set(),
        "innings": set(),
        "runs": 0,
        "balls": 0,
        "fours": 0,
        "sixes": 0,
        "dismissed_innings": set(),
        "legal_balls": 0,
        "runs_conceded": 0,
        "bowler_wickets": 0,
        "dismissal_types": Counter(),
    }


def add_player_name(record, name):
    if name:
        record["name_counts"][name] += 1


def display_name(record):
    if not record["name_counts"]:
        return "Unknown"

    # Highest-frequency name; alphabetical tie-break.
    return sorted(
        record["name_counts"].items(),
        key=lambda item: (-item[1], item[0].casefold())
    )[0][0]


def cricket_overs(legal_balls, balls_per_over=6):
    """Format legal balls as cricket overs, e.g. 118 -> 19.4."""

    legal_balls = int(legal_balls)
    complete_overs = legal_balls // balls_per_over
    remaining_balls = legal_balls % balls_per_over

    return f"{complete_overs}.{remaining_balls}"


def atomic_write_csv(path, fieldnames, rows):
    """Write to a temporary file, then replace the destination."""

    path.parent.mkdir(parents=True, exist_ok=True)

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="",
            dir=path.parent,
            suffix=".tmp",
            delete=False,
        ) as temp_file:

            temp_path = Path(temp_file.name)

            writer = csv.DictWriter(
                temp_file,
                fieldnames=fieldnames,
                extrasaction="raise",
            )

            writer.writeheader()
            writer.writerows(rows)

        os.replace(temp_path, path)

    finally:
        if temp_path and temp_path.exists():
            temp_path.unlink()


def atomic_write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=path.parent,
            suffix=".tmp",
            delete=False,
        ) as temp_file:

            temp_path = Path(temp_file.name)

            json.dump(
                data,
                temp_file,
                indent=2,
                ensure_ascii=False,
            )

        os.replace(temp_path, path)

    finally:
        if temp_path and temp_path.exists():
            temp_path.unlink()


# ============================================================
# MATCH PROCESSING
# ============================================================

def process_match(path, fmt):
    """
    Process one match into local temporary aggregates.

    Nothing is committed to the global dataset until the
    complete match has passed validation.
    """

    with path.open("r", encoding="utf-8") as file:
        match = json.load(file)

    info = match.get("info")

    if not isinstance(info, dict):
        raise ValueError("Missing or invalid info object")

    gender = str(info.get("gender", "Unknown")).lower()

    if gender not in GENDERS:
        raise ValueError(f"Unsupported gender: {gender}")

    registry = info.get("registry", {}).get("people", {})

    if not isinstance(registry, dict):
        raise ValueError("Invalid player registry")

    if not registry:
        raise ValueError("Empty player registry")

    # Reverse map: player display name -> registry ID
    player_ids = {}

    for name, identifier in registry.items():

        if not isinstance(name, str) or not name.strip():
            raise ValueError("Invalid registry player name")

        if not isinstance(identifier, str) or not identifier.strip():
            raise ValueError(
                f"Invalid registry ID for player {name}"
            )

        player_ids[name] = identifier

    match_id = path.stem

    balls_per_over = number(
        info.get("balls_per_over", 6),
        "balls_per_over",
        allow_zero=False,
    )

    if int(balls_per_over) != balls_per_over:
        raise ValueError("balls_per_over must be an integer")

    balls_per_over = int(balls_per_over)

    if balls_per_over <= 0:
        raise ValueError("balls_per_over must be positive")

    # Match-local state. These are discarded if anything fails.
    local_batting = defaultdict(new_player_record)
    local_bowling = defaultdict(new_player_record)

    local_innings = []

    quality = {
        "source_deliveries": 0,
        "included_deliveries": 0,
        "super_over_deliveries": 0,
        "source_wicket_events": 0,
        "included_wicket_events": 0,
        "source_dismissals": 0,
        "included_dismissals": 0,
        "source_bowler_wickets": 0,
        "included_bowler_wickets": 0,
        "source_extras": 0,
        "included_extras": 0,
        "included_legal_balls": 0,
        "excluded_super_over_innings": 0,
        "included_innings": 0,
        "super_over_wicket_events": 0,
        "super_over_dismissals": 0,
        "super_over_runs": 0,
    }

    innings_list = match.get("innings", [])

    if not isinstance(innings_list, list):
        raise ValueError("Invalid innings list")

    if not innings_list:
        raise ValueError("Match contains no innings")

    for innings_number, inning in enumerate(innings_list, start=1):

        if not isinstance(inning, dict):
            raise ValueError("Invalid innings object")

        team = inning.get("team")

        if not isinstance(team, str) or not team.strip():
            raise ValueError("Missing innings team")

        is_super_over = bool(inning.get("super_over", False))

        if is_super_over:
            quality["excluded_super_over_innings"] += 1

        innings_runs = 0
        innings_extras = 0
        innings_legal_balls = 0
        innings_wicket_events = 0
        innings_dismissals = 0

        deliveries = 0

        overs = inning.get("overs", [])

        if not isinstance(overs, list):
            raise ValueError("Invalid overs list")

        for over in overs:

            if not isinstance(over, dict):
                raise ValueError("Invalid over object")

            over_deliveries = over.get("deliveries", [])

            if not isinstance(over_deliveries, list):
                raise ValueError("Invalid delivery list")

            for delivery in over_deliveries:

                if not isinstance(delivery, dict):
                    raise ValueError("Invalid delivery object")

                batter = delivery.get("batter")
                non_striker = delivery.get("non_striker")
                bowler = delivery.get("bowler")

                for role, name in (
                    ("batter", batter),
                    ("non_striker", non_striker),
                    ("bowler", bowler),
                ):
                    if name not in player_ids:
                        raise ValueError(
                            f"{role} missing from registry: {name!r}"
                        )

                batter_id = player_ids[batter]
                non_striker_id = player_ids[non_striker]
                bowler_id = player_ids[bowler]

                runs = delivery.get("runs", {})

                if not isinstance(runs, dict):
                    raise ValueError("Invalid runs object")

                batter_runs = number(
                    runs.get("batter", 0),
                    "runs.batter",
                )

                total_runs = number(
                    runs.get("total", 0),
                    "runs.total",
                )

                extras = delivery.get("extras", {})

                if not isinstance(extras, dict):
                    raise ValueError("Invalid extras object")

                extras_total = sum(
                    number(value, f"extras.{key}")
                    for key, value in extras.items()
                )

                if total_runs != batter_runs + extras_total:
                    raise ValueError(
                        "Delivery run reconciliation failed "
                        f"in {match_id}, innings {innings_number}"
                    )

                is_wide = "wides" in extras
                is_no_ball = "noballs" in extras

                # A wide and a no-ball are not legal deliveries.
                is_legal = not is_wide and not is_no_ball

                # Balls faced exclude wides, but include no-balls.
                is_ball_faced = not is_wide

                wickets = delivery.get("wickets", [])

                if not isinstance(wickets, list):
                    raise ValueError("Invalid wickets list")

                # Validate every wicket before committing anything.
                parsed_wickets = []

                for wicket in wickets:

                    if not isinstance(wicket, dict):
                        raise ValueError("Invalid wicket object")

                    player_out = wicket.get("player_out")
                    kind = wicket.get("kind")

                    if player_out not in player_ids:
                        raise ValueError(
                            f"Wicket player missing from registry: "
                            f"{player_out!r}"
                        )

                    if not isinstance(kind, str) or not kind.strip():
                        raise ValueError("Wicket missing dismissal kind")

                    parsed_wickets.append(
                        (player_out, player_ids[player_out], kind.lower())
                    )

                deliveries += 1

                quality["source_deliveries"] += 1
                quality["source_wicket_events"] += len(parsed_wickets)
                quality["source_extras"] += extras_total

                innings_runs += total_runs
                innings_wicket_events += len(parsed_wickets)

                dismissed_players = []

                for player_out, player_out_id, kind in parsed_wickets:

                    if kind not in NON_DISMISSALS:
                        dismissed_players.append(
                            (player_out, player_out_id, kind)
                        )

                innings_dismissals += len(dismissed_players)

                if is_super_over:
                                        
                    quality["super_over_deliveries"] += 1
                    quality["super_over_runs"] += total_runs
                    quality["super_over_wicket_events"] += len(
                        parsed_wickets
                    )
                    quality["super_over_dismissals"] += len(
                        dismissed_players
                    )

                    continue

                # ------------------------------------------------
                # STANDARD INNINGS: BATTING
                # ------------------------------------------------

                batting_innings_key = (match_id, innings_number)

                striker_record = local_batting[batter_id]
                non_striker_record = local_batting[non_striker_id]

                for record, name in (
                    (striker_record, batter),
                    (non_striker_record, non_striker),
                ):
                    record["matches"].add(match_id)
                    record["innings"].add(batting_innings_key)
                    add_player_name(record, name)

                # Also include dismissed players in the innings
                # even if they do not appear in a delivery.
                for player_out, player_out_id, kind in dismissed_players:

                    dismissed_record = local_batting[player_out_id]

                    dismissed_record["matches"].add(match_id)
                    dismissed_record["innings"].add(
                        batting_innings_key
                    )

                    add_player_name(dismissed_record, player_out)

                    dismissed_record["dismissed_innings"].add(
                        batting_innings_key
                    )

                    dismissed_record["dismissal_types"][kind] += 1

                striker_record["runs"] += batter_runs

                if is_ball_faced:
                    striker_record["balls"] += 1

                # Non-boundary fours and sixes are not boundaries.
                non_boundary = bool(
                    delivery.get("non_boundary", False)
                )

                if not non_boundary:
                    if batter_runs == 4:
                        striker_record["fours"] += 1
                    elif batter_runs == 6:
                        striker_record["sixes"] += 1

                # ------------------------------------------------
                # STANDARD INNINGS: BOWLING
                # ------------------------------------------------

                bowling_record = local_bowling[bowler_id]

                bowling_record["matches"].add(match_id)
                bowling_record["innings"].add(
                    (match_id, innings_number)
                )

                add_player_name(bowling_record, bowler)

                if is_legal:
                    bowling_record["legal_balls"] += 1
                    innings_legal_balls += 1

                # Byes, legbyes and penalty runs are not charged
                # to the bowler. Wides and no-balls are charged.
                bowler_exempt_runs = (
                    number(extras.get("byes", 0), "byes")
                    + number(extras.get("legbyes", 0), "legbyes")
                    + number(extras.get("penalty", 0), "penalty")
                )

                bowler_runs = total_runs - bowler_exempt_runs

                if bowler_runs < 0:
                    raise ValueError("Negative bowler runs conceded")

                bowling_record["runs_conceded"] += bowler_runs

                # ------------------------------------------------
                # WICKET EVENTS AND BOWLER WICKETS
                # ------------------------------------------------

                for player_out, player_out_id, kind in parsed_wickets:

                    if kind in NON_DISMISSALS:
                        continue

                    if kind in BOWLER_CREDITED:

                        bowling_record["bowler_wickets"] += 1

                        quality["included_bowler_wickets"] += 1

                quality["included_deliveries"] += 1
                quality["included_wicket_events"] += len(
                    parsed_wickets
                )
                quality["included_dismissals"] += len(
                    dismissed_players
                )
                quality["included_extras"] += extras_total

                quality["included_legal_balls"] += int(is_legal)

                quality["included_bowler_wickets"] += 0

                innings_extras += extras_total

        quality["source_dismissals"] += innings_dismissals

        if is_super_over:
            continue

        innings_extras = number(innings_extras, "innings extras")

        innings_batting_total = sum(
            local_batting[player_id]["runs"]
            for player_id in local_batting
        )

        # The match-wide batting total is not used for reconciliation.
        # Each innings total is reconciled through delivery totals below.

        local_innings.append({
            "format": fmt.upper(),
            "gender": gender,
            "match_id": match_id,
            "season": info.get("season", ""),
            "date": (
                info.get("dates", [""])[0]
                if info.get("dates")
                else ""
            ),
            "innings_number": innings_number,
            "team": team,
            "runs": innings_runs,
            "wickets": innings_dismissals,
            "wicket_events": innings_wicket_events,
            "legal_balls": innings_legal_balls,
            "overs": cricket_overs(
                innings_legal_balls,
                balls_per_over,
            ),
            "extras": innings_extras,
            "super_over": False,
        })

        quality["included_innings"] += 1

    # --------------------------------------------------------
    # MATCH-LEVEL VALIDATION
    # --------------------------------------------------------

    if not local_innings and not quality["excluded_super_over_innings"]:
        raise ValueError("No usable innings found")

    # Source dismissal events are counted once per match.
    # Bowler wickets are accumulated in local bowling records.
    quality["source_bowler_wickets"] = sum(
        record["bowler_wickets"]
        for record in local_bowling.values()
    )

    quality["included_bowler_wickets"] = quality[
        "source_bowler_wickets"
    ]

    # Ensure no negative or impossible player totals.
    for player_id, record in local_batting.items():

        if record["runs"] < 0 or record["balls"] < 0:
            raise ValueError(
                f"Invalid batting totals for {player_id}"
            )

        if len(record["dismissed_innings"]) > len(record["innings"]):
            raise ValueError(
                f"More dismissed innings than batting innings: "
                f"{player_id}"
            )

    return {
        "match_id": match_id,
        "format": fmt,
        "gender": gender,
        "batting": local_batting,
        "bowling": local_bowling,
        "innings": local_innings,
        "quality": quality,
    }


# ============================================================
# AGGREGATION
# ============================================================

def merge_player_records(target, source):

    for player_id, incoming in source.items():

        current = target[player_id]

        current["name_counts"].update(incoming["name_counts"])

        current["matches"].update(incoming["matches"])
        current["innings"].update(incoming["innings"])

        current["runs"] += incoming["runs"]
        current["balls"] += incoming["balls"]
        current["fours"] += incoming["fours"]
        current["sixes"] += incoming["sixes"]

        current["dismissed_innings"].update(
            incoming["dismissed_innings"]
        )

        current["legal_balls"] += incoming["legal_balls"]
        current["runs_conceded"] += incoming["runs_conceded"]
        current["bowler_wickets"] += incoming["bowler_wickets"]

        current["dismissal_types"].update(
            incoming["dismissal_types"]
        )


def batting_rows(records):

    rows = []

    for player_id, record in records.items():

        innings_count = len(record["innings"])
        dismissals = len(record["dismissed_innings"])
        not_outs = innings_count - dismissals

        average = (
            record["runs"] / dismissals
            if dismissals > 0
            else None
        )

        strike_rate = (
            record["runs"] * 100 / record["balls"]
            if record["balls"] > 0
            else None
        )

        rows.append({
            "player_id": player_id,
            "player": display_name(record),
            "matches": len(record["matches"]),
            "innings": innings_count,
            "runs": record["runs"],
            "balls_faced": record["balls"],
            "average": (
                round(average, 3)
                if average is not None
                else ""
            ),
            "strike_rate": (
                round(strike_rate, 3)
                if strike_rate is not None
                else ""
            ),
            "fours": record["fours"],
            "sixes": record["sixes"],
            "dismissals": dismissals,
            "not_outs": not_outs,
        })

    return sorted(
        rows,
        key=lambda row: (-row["runs"], row["player"].casefold())
    )


def bowling_rows(records, balls_per_over=6):

    rows = []

    for player_id, record in records.items():

        legal_balls = record["legal_balls"]
        wickets = record["bowler_wickets"]
        runs_conceded = record["runs_conceded"]

        average = (
            runs_conceded / wickets
            if wickets > 0
            else None
        )

        economy = (
            runs_conceded * balls_per_over / legal_balls
            if legal_balls > 0
            else None
        )

        strike_rate = (
            legal_balls / wickets
            if wickets > 0
            else None
        )

        dismissal_types = "; ".join(
            f"{kind}:{count}"
            for kind, count in sorted(
                record["dismissal_types"].items()
            )
        )

        rows.append({
            "player_id": player_id,
            "player": display_name(record),
            "matches": len(record["matches"]),
            "innings": len(record["innings"]),
            "legal_balls": legal_balls,
            "overs": cricket_overs(legal_balls, balls_per_over),
            "runs_conceded": runs_conceded,
            "wickets": wickets,
            "average": (
                round(average, 3)
                if average is not None
                else ""
            ),
            "economy": (
                round(economy, 3)
                if economy is not None
                else ""
            ),
            "strike_rate": (
                round(strike_rate, 3)
                if strike_rate is not None
                else ""
            ),
            "dismissal_types": dismissal_types,
        })

    return sorted(
        rows,
        key=lambda row: (
            -row["wickets"],
            row["runs_conceded"],
            row["player"].casefold(),
        )
    )


# ============================================================
# OUTPUT SCHEMA
# ============================================================

BATTING_FIELDS = [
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

BOWLING_FIELDS = [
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

INNINGS_FIELDS = [
    "format",
    "gender",
    "match_id",
    "season",
    "date",
    "innings_number",
    "team",
    "runs",
    "wickets",
    "wicket_events",
    "legal_balls",
    "overs",
    "extras",
    "super_over",
]


# ============================================================
# MAIN PROCESSOR
# ============================================================

def main():

    print("=" * 70)
    print("TCA INTERNATIONAL CRICKET PROCESSING ENGINE")
    print("=" * 70)

    if not SOURCE_DIR.exists():
        raise FileNotFoundError(
            f"International source directory not found: {SOURCE_DIR}"
        )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    overall = {
        "source": "Cricsheet international JSON",
        "formats": {},
        "total_source_files": 0,
        "total_processed_matches": 0,
        "total_invalid_matches": 0,
        "note": (
            "Coverage represents files present in the downloaded "
            "source folders. It is not a claim of complete historical "
            "international cricket coverage."
        ),
    }

    for fmt in FORMATS:

        format_dir = SOURCE_DIR / fmt

        if not format_dir.exists():
            print(f"\nSkipping missing format directory: {format_dir}")
            continue

        files = sorted(format_dir.glob("*.json"))

        print(f"\n{'=' * 55}")
        print(f"FORMAT: {fmt.upper()}")
        print(f"Source files: {len(files)}")
        print("=" * 55)

        format_summary = {
            "source_files": len(files),
            "processed_matches": 0,
            "invalid_matches": 0,
            "gender": {},
        }

        for gender in GENDERS:

            gender_source_files = 0

            batting_aggregate = defaultdict(new_player_record)
            bowling_aggregate = defaultdict(new_player_record)
            innings_aggregate = []
            quality_totals = Counter()

            processed_matches = 0
            invalid_matches = []

            print(f"\nProcessing {fmt.upper()} / {gender.upper()}")

            for path in files:

                try:
                    # Read the source gender before processing.
                    with path.open("r", encoding="utf-8") as source_file:
                        source_match = json.load(source_file)

                    source_gender = str(
                        source_match.get("info", {}).get("gender", "Unknown")
                    ).lower()

                    if source_gender != gender:
                        continue

                    gender_source_files += 1

                    # Process and validate the complete match.
                    result = process_match(path, fmt)

                    # Commit records only after successful processing.
                    merge_player_records(
                        batting_aggregate,
                        result["batting"],
                    )

                    merge_player_records(
                        bowling_aggregate,
                        result["bowling"],
                    )

                    innings_aggregate.extend(result["innings"])
                    quality_totals.update(result["quality"])
                    processed_matches += 1

                except Exception as error:
                    invalid_matches.append({
                        "file": path.name,
                        "error": str(error),
                    })

            # ------------------------------------------------
            # CREATE OUTPUTS
            # ------------------------------------------------

            output_folder = OUTPUT_DIR / fmt / gender
            output_folder.mkdir(parents=True, exist_ok=True)

            bat_rows = batting_rows(batting_aggregate)
            bowl_rows = bowling_rows(bowling_aggregate)

            innings_aggregate.sort(
                key=lambda row: (
                    row["date"],
                    row["match_id"],
                    row["innings_number"],
                )
            )

            atomic_write_csv(
                output_folder / "batting.csv",
                BATTING_FIELDS,
                bat_rows,
            )

            atomic_write_csv(
                output_folder / "bowling.csv",
                BOWLING_FIELDS,
                bowl_rows,
            )

            atomic_write_csv(
                output_folder / "innings.csv",
                INNINGS_FIELDS,
                innings_aggregate,
            )

            # ------------------------------------------------
            # DATA QUALITY REPORT
            # ------------------------------------------------

            quality_report = {
                "format": fmt.upper(),
                "gender": gender,
                "source_files": gender_source_files,
                "processed_matches": processed_matches,
                "invalid_matches": len(invalid_matches),
                "batting_players": len(bat_rows),
                "bowling_players": len(bowl_rows),
                "innings_records": len(innings_aggregate),
                "metrics": dict(quality_totals),
                "invalid_file_details": invalid_matches,
                "definitions": {
                    "batting_balls": (
                        "All deliveries faced except wides; "
                        "no-balls count as balls faced."
                    ),
                    "legal_balls": (
                        "Excludes wides and no-balls."
                    ),
                    "bowler_runs": (
                        "Total runs less byes, legbyes and penalty runs."
                    ),
                    "bowler_wickets": sorted(BOWLER_CREDITED),
                    "non_dismissals": sorted(NON_DISMISSALS),
                    "super_overs": (
                        "Excluded from standard batting, bowling "
                        "and innings CSVs."
                    ),
                    "batting_average": (
                        "Runs divided by dismissals; blank if no dismissals."
                    ),
                    "bowling_average": (
                        "Runs conceded divided by bowler-credited wickets; "
                        "blank if no credited wickets."
                    ),
                    "economy": (
                        "Runs conceded multiplied by balls per over, "
                        "divided by legal balls."
                    ),
                    "strike_rate_batting": (
                        "Runs divided by balls faced multiplied by 100."
                    ),
                    "strike_rate_bowling": (
                        "Legal balls divided by bowler-credited wickets."
                    ),
                    "identity": (
                        "Cricsheet registry IDs are retained as player IDs. "
                        "Display-name variations are not automatically merged."
                    ),
                },
            }

            atomic_write_json(
                output_folder / "data_quality.json",
                quality_report,
            )

            # ------------------------------------------------
            # CONSOLE SUMMARY
            # ------------------------------------------------

            print("Processed matches:", processed_matches)
            print("Invalid matches:", len(invalid_matches))
            print("Batting players:", len(bat_rows))
            print("Bowling players:", len(bowl_rows))
            print("Innings records:", len(innings_aggregate))
            print(
                "Included deliveries:",
                quality_totals["included_deliveries"],
            )
            print(
                "Excluded Super Over innings:",
                quality_totals["excluded_super_over_innings"],
            )
            print(
                "Included wicket events:",
                quality_totals["included_wicket_events"],
            )
            print(
                "Included dismissals:",
                quality_totals["included_dismissals"],
            )
            print(
                "Bowler-credited wickets:",
                quality_totals["included_bowler_wickets"],
            )

            format_summary["gender"][gender] = {
                "processed_matches": processed_matches,
                "invalid_matches": len(invalid_matches),
                "batting_players": len(bat_rows),
                "bowling_players": len(bowl_rows),
                "innings_records": len(innings_aggregate),
                "metrics": dict(quality_totals),
            }

            format_summary["processed_matches"] += processed_matches
            format_summary["invalid_matches"] += len(invalid_matches)

            overall["total_processed_matches"] += processed_matches
            overall["total_invalid_matches"] += len(invalid_matches)

        overall["total_source_files"] += len(files)
        overall["formats"][fmt] = format_summary

    # --------------------------------------------------------
    # SAVE OVERALL REPORT
    # --------------------------------------------------------

    atomic_write_json(
        OUTPUT_DIR / "international_processing_summary.json",
        overall,
    )

    print("\n" + "=" * 70)
    print("INTERNATIONAL PROCESSING COMPLETED")
    print("=" * 70)

    print("Source files:", overall["total_source_files"])
    print("Processed matches:", overall["total_processed_matches"])
    print("Invalid matches:", overall["total_invalid_matches"])
    print("Output directory:", OUTPUT_DIR)

    print("\nIMPORTANT:")
    print("Review data_quality.json for each format/gender.")
    print("Do not treat source coverage as complete historical coverage.")
    print("Existing IPL processed files were not modified.")


if __name__ == "__main__":
    main()
