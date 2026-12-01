
import json
from pathlib import Path
from collections import Counter

DATA_DIR = Path("data/raw/ipl")

match_files = sorted(DATA_DIR.glob("*.json"))

print("=" * 55)
print("TCA CRICKET INTELLIGENCE — IPL DATA VALIDATION")
print("=" * 55)

print(f"\nJSON files discovered: {len(match_files)}")

match_ids = []
total_innings = 0
total_deliveries = 0
invalid_files = []
delivery_keys = set()
duplicate_delivery_keys = 0
missing_match_ids = 0

for file_path in match_files:
    try:
        with file_path.open("r", encoding="utf-8") as file:
            match = json.load(file)

        info = match.get("info", {})
        meta = match.get("meta", {})
        innings = match.get("innings", [])

        match_id = file_path.stem

        if not innings:
            invalid_files.append((file_path.name, "No innings"))
            continue

        match_ids.append(match_id)
        total_innings += len(innings)

        for innings_number, inning in enumerate(innings, start=1):
            for over in inning.get("overs", []):
                over_number = over.get("over")

                for delivery_number, delivery in enumerate(
                    over.get("deliveries", []), start=1
                ):
                    total_deliveries += 1

                    key = (
                        match_id,
                        innings_number,
                        over_number,
                        delivery_number,
                    )

                    if key in delivery_keys:
                        duplicate_delivery_keys += 1
                    else:
                        delivery_keys.add(key)

                    if not delivery.get("batter"):
                        missing_match_ids += 1

    except (json.JSONDecodeError, OSError, TypeError) as error:
        invalid_files.append((file_path.name, str(error)))

unique_match_ids = len(set(match_ids))

print("\n--- VALIDATION RESULTS ---")
print(f"Files discovered: {len(match_files)}")
print(f"Valid match files: {len(match_ids)}")
print(f"Unique match IDs: {unique_match_ids}")
print(f"Total innings: {total_innings}")
print(f"Total deliveries: {total_deliveries}")
print(f"Duplicate delivery keys: {duplicate_delivery_keys}")
print(f"Deliveries missing batter field: {missing_match_ids}")
print(f"Invalid files: {len(invalid_files)}")

if invalid_files:
    print("\n--- INVALID FILE DETAILS ---")
    for filename, reason in invalid_files[:20]:
        print(f"{filename}: {reason}")

print("\n--- FINAL STATUS ---")

if (
    len(match_ids) == len(match_files)
    and unique_match_ids == len(match_ids)
    and duplicate_delivery_keys == 0
    and missing_match_ids == 0
):
    print("STRUCTURAL VALIDATION PASSED")
else:
    print("VALIDATION NEEDS REVIEW")

print("\nNote: Structural validation does not yet prove")
print("that every cricket statistic is correctly calculated.")
print("=" * 55)
