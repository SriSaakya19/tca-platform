
import csv
import json
from pathlib import Path
from collections import defaultdict

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "ipl"
PROCESSED_DIR = BASE_DIR / "processed"

innings_csv = PROCESSED_DIR / "innings.csv"

with innings_csv.open("r", encoding="utf-8-sig", newline="") as f:
    processed_rows = list(csv.DictReader(f))

processed = {
    (row["match_id"], int(row["innings_number"])): row
    for row in processed_rows
}

expected = {}
source_deliveries = 0
source_wickets = 0
source_extras = 0
source_runs = 0
super_over_deliveries = 0
super_over_innings = 0
duplicate_source_keys = 0
source_keys = set()
invalid_source_files = []

for path in sorted(RAW_DIR.glob("*.json")):
    try:
        with path.open("r", encoding="utf-8") as f:
            match = json.load(f)

        match_id = path.stem

        for innings_number, innings in enumerate(
            match.get("innings", []), start=1
        ):
            is_super_over = innings.get("super_over", False)

            if is_super_over:
                super_over_innings += 1

            runs = 0
            extras_total = 0
            legal_balls = 0
            wickets = 0

            for over_index, over in enumerate(
                innings.get("overs", [])
            ):
                over_number = over.get("over", over_index)

                for ball_index, delivery in enumerate(
                    over.get("deliveries", [])
                ):
                    key = (
                        match_id,
                        innings_number,
                        over_number,
                        ball_index,
                    )

                    if key in source_keys:
                        duplicate_source_keys += 1
                    source_keys.add(key)

                    delivery_runs = delivery.get("runs", {})
                    extras = delivery.get("extras", {})

                    batter_runs = int(
                        delivery_runs.get("batter", 0)
                    )
                    extra_runs = int(
                        delivery_runs.get("extras", 0)
                    )
                    total = int(
                        delivery_runs.get("total", 0)
                    )

                    if total != batter_runs + extra_runs:
                        raise ValueError(
                            f"Run equation failed: {match_id}, "
                            f"innings {innings_number}"
                        )

                    if extra_runs != sum(
                        int(value) for value in extras.values()
                    ):
                        raise ValueError(
                            f"Extras equation failed: {match_id}, "
                            f"innings {innings_number}"
                        )

                    if is_super_over:
                        super_over_deliveries += 1
                        continue

                    source_deliveries += 1
                    runs += total
                    extras_total += extra_runs

                    source_runs += total
                    source_extras += extra_runs

                    is_wide = int(extras.get("wides", 0)) > 0
                    is_no_ball = int(extras.get("noballs", 0)) > 0

                    if not is_wide and not is_no_ball:
                        legal_balls += 1

                    for wicket in delivery.get("wickets", []):
                        source_wickets += 1

                        if str(wicket.get("kind", "")).lower() != "retired hurt":
                            wickets += 1

            if not is_super_over:
                expected[(match_id, innings_number)] = {
                    "runs": runs,
                    "extras": extras_total,
                    "legal_balls": legal_balls,
                    "wickets": wickets,
                }

    except Exception as error:
        invalid_source_files.append(
            (path.name, str(error))
        )

# ------------------------------------------------------------
# COMPARE SOURCE INNINGS WITH PROCESSED CSV
# ------------------------------------------------------------

missing_rows = []
unexpected_rows = []
mismatches = []

for key, values in expected.items():
    row = processed.get(key)

    if row is None:
        missing_rows.append(key)
        continue

    for field, expected_value in values.items():
        actual_value = int(row[field])

        if actual_value != expected_value:
            mismatches.append({
                "match_id": key[0],
                "innings": key[1],
                "field": field,
                "expected": expected_value,
                "actual": actual_value,
            })

for key in processed:
    if key not in expected:
        unexpected_rows.append(key)

print("=" * 65)
print("TCA IPL — INDEPENDENT SOURCE RECONCILIATION")
print("=" * 65)

print(f"Source JSON files: {len(list(RAW_DIR.glob('*.json')))}")
print(f"Source deliveries excluding Super Overs: {source_deliveries}")
print(f"Super Over deliveries excluded: {super_over_deliveries}")
print(f"Super Over innings excluded: {super_over_innings}")
print(f"Source wicket events excluding Super Overs: {source_wickets}")
print(f"Source total runs: {source_runs}")
print(f"Source extras: {source_extras}")

print("\n--- INNINGS RECONCILIATION ---")
print(f"Source innings: {len(expected)}")
print(f"Processed innings: {len(processed)}")
print(f"Missing CSV innings: {len(missing_rows)}")
print(f"Unexpected CSV innings: {len(unexpected_rows)}")
print(f"Field mismatches: {len(mismatches)}")

print("\n--- SOURCE INTEGRITY ---")
print(f"Duplicate source delivery keys: {duplicate_source_keys}")
print(f"Invalid source files: {len(invalid_source_files)}")

if mismatches:
    print("\n--- FIRST 20 MISMATCHES ---")
    for item in mismatches[:20]:
        print(item)

if missing_rows:
    print("\n--- FIRST 20 MISSING INNINGS ---")
    print(missing_rows[:20])

if unexpected_rows:
    print("\n--- FIRST 20 UNEXPECTED INNINGS ---")
    print(unexpected_rows[:20])

if invalid_source_files:
    print("\n--- INVALID FILES ---")
    for item in invalid_source_files[:20]:
        print(item)

passed = (
    not mismatches
    and not missing_rows
    and not unexpected_rows
    and duplicate_source_keys == 0
    and not invalid_source_files
    and len(expected) == len(processed)
)

print("\n--- FINAL STATUS ---")
print(
    "INNINGS RECONCILIATION PASSED"
    if passed
    else "RECONCILIATION NEEDS REVIEW"
)
print("=" * 65)
