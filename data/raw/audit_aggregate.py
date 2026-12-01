
import csv
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
OUT = BASE / "processed"

def read_csv(name):
    with (OUT / name).open(
        "r", encoding="utf-8-sig", newline=""
    ) as f:
        return list(csv.DictReader(f))

batting = read_csv("batting.csv")
innings = read_csv("innings.csv")
quality_path = OUT / "data_quality.json"

with quality_path.open("r", encoding="utf-8") as f:
    quality = json.load(f)

total_batter_runs = sum(int(r["runs"]) for r in batting)
total_dismissals = sum(int(r["dismissals"]) for r in batting)

total_innings_runs = sum(int(r["runs"]) for r in innings)
total_innings_extras = sum(int(r["extras"]) for r in innings)
total_innings_wickets = sum(int(r["wickets"]) for r in innings)

source_runs = quality["total_runs_from_deliveries"]
source_extras = quality["total_extras_from_deliveries"]

print("=" * 60)
print("TCA — AGGREGATE DATA INTEGRITY AUDIT")
print("=" * 60)

checks = {
    "Player batter runs vs innings batter runs": (
        total_batter_runs,
        total_innings_runs - total_innings_extras,
    ),
    "Innings runs vs source delivery runs": (
        total_innings_runs,
        source_runs,
    ),
    "Innings extras vs source delivery extras": (
        total_innings_extras,
        source_extras,
    ),
    "Innings wickets vs player dismissals": (
        total_innings_wickets,
        total_dismissals,
    ),
}

passed = True

for label, (actual, expected) in checks.items():
    ok = actual == expected
    passed = passed and ok

    print(f"\n{label}")
    print(f"  Actual:   {actual}")
    print(f"  Expected: {expected}")
    print(f"  Result:   {'PASS' if ok else 'REVIEW'}")

print("\n--- FINAL STATUS ---")
print(
    "AGGREGATE CHECKS PASSED"
    if passed
    else "AGGREGATE REVIEW REQUIRED"
)
print("=" * 60)
