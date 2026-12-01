
import json
from pathlib import Path
from collections import Counter

BASE_DIR = Path(__file__).resolve().parent
FORMATS_DIR = BASE_DIR / "international"

match_types = Counter()
genders = Counter()
seasons = Counter()
balls_per_over = Counter()
team_names = Counter()
dismissal_types = Counter()
extra_types = Counter()
innings_counts = Counter()

total_files = 0
invalid_files = 0
total_deliveries = 0
total_wickets = 0
deliveries_with_extras = 0
deliveries_with_wickets = 0

for format_dir in sorted(FORMATS_DIR.iterdir()):

    if not format_dir.is_dir():
        continue

    files = list(format_dir.rglob("*.json"))

    print(f"\nInspecting {format_dir.name}: {len(files)} files")

    for path in files:
        try:
            with path.open("r", encoding="utf-8") as f:
                match = json.load(f)

            info = match.get("info", {})

            total_files += 1

            match_types[str(info.get("match_type"))] += 1
            genders[str(info.get("gender", "Unknown"))] += 1
            seasons[str(info.get("season", "Unknown"))] += 1
            balls_per_over[str(info.get("balls_per_over", 6))] += 1

            for team in info.get("teams", []):
                team_names[team] += 1

            innings = match.get("innings", [])
            innings_counts[len(innings)] += 1

            for inning in innings:
                for over in inning.get("overs", []):
                    for delivery in over.get("deliveries", []):

                        total_deliveries += 1

                        extras = delivery.get("extras", {})
                        wickets = delivery.get("wickets", [])

                        if extras:
                            deliveries_with_extras += 1

                        for extra_type, amount in extras.items():
                            extra_types[extra_type] += 1

                        if wickets:
                            deliveries_with_wickets += 1

                        for wicket in wickets:
                            total_wickets += 1
                            dismissal_types[
                                str(wicket.get("kind", "unknown")).lower()
                            ] += 1

        except Exception:
            invalid_files += 1

print("\n" + "=" * 60)
print("TCA INTERNATIONAL SCHEMA AUDIT")
print("=" * 60)

print("Files processed:", total_files)
print("Invalid files:", invalid_files)
print("Match types:", dict(match_types))
print("Genders:", dict(genders))
print("Balls per over:", dict(balls_per_over))
print("Innings per match:", dict(innings_counts))
print("Total deliveries:", total_deliveries)
print("Total wicket events:", total_wickets)
print("Deliveries with extras:", deliveries_with_extras)
print("Deliveries with wickets:", deliveries_with_wickets)

print("\nDismissal types:")
for name, count in dismissal_types.most_common():
    print(f"{name}: {count}")

print("\nExtras:")
for name, count in extra_types.most_common():
    print(f"{name}: {count}")

print("\nMost represented teams:")
for name, count in team_names.most_common(20):
    print(f"{name}: {count}")

print("\nINTERNATIONAL SCHEMA AUDIT COMPLETE")
