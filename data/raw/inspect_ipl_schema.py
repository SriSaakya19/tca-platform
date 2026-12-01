
import json
from pathlib import Path
from collections import Counter

DATA_DIR = Path("data/raw/ipl")

files = sorted(DATA_DIR.glob("*.json"))

extras_types = Counter()
wicket_types = Counter()
match_types = Counter()
seasons = Counter()
balls_per_over = Counter()
delivery_keys = Counter()
missing_fields = Counter()
team_names = Counter()

total_deliveries = 0
total_wickets = 0
deliveries_with_extras = 0
deliveries_with_wickets = 0

for path in files:
    with path.open("r", encoding="utf-8") as f:
        match = json.load(f)

    info = match.get("info", {})

    match_types[str(info.get("match_type"))] += 1
    seasons[str(info.get("season"))] += 1
    balls_per_over[str(info.get("balls_per_over", 6))] += 1

    for team in info.get("teams", []):
        team_names[team] += 1

    for innings in match.get("innings", []):
        for over in innings.get("overs", []):
            for delivery in over.get("deliveries", []):
                total_deliveries += 1

                for key in delivery:
                    delivery_keys[key] += 1

                for field in ("batter", "bowler", "non_striker", "runs"):
                    if field not in delivery:
                        missing_fields[field] += 1

                extras = delivery.get("extras", {})
                if extras:
                    deliveries_with_extras += 1

                for extra_type, value in extras.items():
                    extras_types[extra_type] += 1

                wickets = delivery.get("wickets", [])
                if wickets:
                    deliveries_with_wickets += 1

                for wicket in wickets:
                    total_wickets += 1
                    wicket_types[str(wicket.get("kind", "UNKNOWN"))] += 1

print("=" * 60)
print("TCA — CRICSHEET IPL SCHEMA AUDIT")
print("=" * 60)

print(f"\nMatch files: {len(files)}")
print(f"Total deliveries: {total_deliveries}")
print(f"Deliveries with extras: {deliveries_with_extras}")
print(f"Deliveries with wickets: {deliveries_with_wickets}")
print(f"Total wicket events: {total_wickets}")

print("\n--- DELIVERY KEYS ---")
for key, count in delivery_keys.most_common():
    print(f"{key}: {count}")

print("\n--- EXTRAS TYPES ---")
for key, count in extras_types.most_common():
    print(f"{key}: {count}")

print("\n--- DISMISSAL TYPES ---")
for key, count in wicket_types.most_common():
    print(f"{key}: {count}")

print("\n--- MATCH TYPES ---")
for key, count in match_types.items():
    print(f"{key}: {count}")

print("\n--- SEASONS ---")
for key, count in sorted(seasons.items()):
    print(f"{key}: {count}")

print("\n--- BALLS PER OVER ---")
for key, count in balls_per_over.items():
    print(f"{key}: {count}")

print("\n--- MISSING REQUIRED FIELDS ---")
print(dict(missing_fields) if missing_fields else "None")

print("\n--- PLAYER REGISTRY SAMPLE ---")
with files[0].open("r", encoding="utf-8") as f:
    sample = json.load(f)

people = sample.get("info", {}).get("registry", {}).get("people", {})
for name, identifier in list(people.items())[:5]:
    print(f"{name}: {identifier}")

print("\n--- AUDIT COMPLETE ---")
