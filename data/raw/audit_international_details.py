
import json
from pathlib import Path
from collections import Counter, defaultdict

# ============================================================
# TCA CRICKET INTELLIGENCE
# INTERNATIONAL IDENTITY & MATCH AUDIT
# ============================================================

BASE_DIR = Path(__file__).resolve().parent / "international"

FORMATS = ["test", "odi", "t20i"]

total_matches = 0
total_innings = 0
super_over_innings = 0

format_gender = Counter()
match_ids = Counter()

registry_names = Counter()
registry_ids = Counter()

# Global registry ID -> observed names
registry_id_names = defaultdict(set)

# Format + gender + registry ID -> observed names
registry_scoped_names = defaultdict(set)

missing_player_entries = Counter()
missing_fields = Counter()

innings_per_team = Counter()
invalid_files = []

# ============================================================
# PROCESS SOURCE FILES
# ============================================================

print("=" * 65)
print("TCA INTERNATIONAL IDENTITY & MATCH AUDIT")
print("=" * 65)

for fmt in FORMATS:

    format_dir = BASE_DIR / fmt

    if not format_dir.exists():
        print(f"WARNING: Missing directory: {format_dir}")
        continue

    files = sorted(format_dir.glob("*.json"))

    for path in files:

        try:
            with path.open("r", encoding="utf-8") as file:
                match = json.load(file)

            info = match.get("info", {})

            total_matches += 1

            match_id = path.stem
            match_ids[(fmt, match_id)] += 1

            # ------------------------------------------------
            # FORMAT AND GENDER
            # ------------------------------------------------

            gender = info.get("gender", "Unknown")
            format_gender[(fmt, gender)] += 1

            # ------------------------------------------------
            # PLAYER REGISTRY
            # ------------------------------------------------

            registry = info.get("registry", {}).get("people", {})

            for name, identifier in registry.items():

                registry_names[name] += 1

                registry_ids[(fmt, identifier)] += 1

                registry_id_names[identifier].add(name)

                registry_scoped_names[
                    (fmt, gender, identifier)
                ].add(name)

            # ------------------------------------------------
            # TEAM COUNTS
            # ------------------------------------------------

            for team in info.get("teams", []):
                # Retained for source coverage inspection
                pass

            # ------------------------------------------------
            # INNINGS AUDIT
            # ------------------------------------------------

            innings_by_team = Counter()

            for inning in match.get("innings", []):

                total_innings += 1

                team = inning.get("team", "Unknown")
                innings_by_team[team] += 1

                if inning.get("super_over", False):
                    super_over_innings += 1

                for over in inning.get("overs", []):

                    for delivery in over.get("deliveries", []):

                        missing = []

                        for field in ["batter", "non_striker", "bowler"]:

                            player_name = delivery.get(field)

                            if not player_name:
                                missing.append(field)
                                missing_fields[field] += 1

                            elif player_name not in registry:
                                missing_player_entries[player_name] += 1

                        # Check player_out references
                        for wicket in delivery.get("wickets", []):

                            player_out = wicket.get("player_out")

                            if not player_out:
                                missing_fields["player_out"] += 1

                            elif player_out not in registry:
                                missing_player_entries[player_out] += 1

            # Record how many innings each team played
            for team, innings_count in innings_by_team.items():
                innings_per_team[(fmt, innings_count)] += 1

        except Exception as error:

            invalid_files.append({
                "file": str(path),
                "error": str(error)
            })

# ============================================================
# DUPLICATE MATCH ID AUDIT
# ============================================================

duplicate_match_ids = {
    key: count
    for key, count in match_ids.items()
    if count > 1
}

# ============================================================
# GLOBAL IDENTITY COLLISIONS
# ============================================================

global_collisions = {
    identifier: sorted(names)
    for identifier, names in registry_id_names.items()
    if len(names) > 1
}

# ============================================================
# FORMAT + GENDER IDENTITY COLLISIONS
# ============================================================

scoped_collisions = {
    key: sorted(names)
    for key, names in registry_scoped_names.items()
    if len(names) > 1
}

# ============================================================
# FINAL REPORT
# ============================================================

print("\nTOTAL SOURCE COVERAGE")
print("-" * 45)

print("Total matches:", total_matches)
print("Total innings:", total_innings)
print("Super Over innings:", super_over_innings)

print("\nFORMAT AND GENDER")
print("-" * 45)

for key, count in sorted(format_gender.items()):
    print(key, count)

print("\nDUPLICATE MATCH IDs WITHIN FORMAT")
print("-" * 45)

if duplicate_match_ids:
    for key, count in sorted(duplicate_match_ids.items()):
        print(key, count)
else:
    print("None")

print("\nPLAYER REGISTRY")
print("-" * 45)

print("Registry name entries:", len(registry_names))
print("Unique names across files:", len(registry_names))
print("Unique global registry IDs:", len(registry_id_names))

print(
    "Missing registry occurrences:",
    sum(missing_player_entries.values())
)

print("Missing fields:", dict(missing_fields))

print("\nMISSING REGISTRY NAMES (TOP 20)")
print("-" * 45)

for name, count in missing_player_entries.most_common(20):
    print(name, count)

print("\nINNINGS PER TEAM")
print("-" * 45)

for key, count in sorted(innings_per_team.items()):
    print(key, count)

# ============================================================
# GLOBAL PLAYER IDENTITY AUDIT
# ============================================================

print("\nGLOBAL PLAYER IDENTITY AUDIT")
print("-" * 45)

print("Unique registry IDs:", len(registry_id_names))

print(
    "Registry IDs associated with multiple names:",
    len(global_collisions)
)

for identifier, names in sorted(global_collisions.items()):
    print(identifier, ":", names)

# ============================================================
# SCOPED IDENTITY AUDIT
# ============================================================

print("\nFORMAT + GENDER IDENTITY COLLISION AUDIT")
print("-" * 45)

print("Scoped registry IDs:", len(registry_scoped_names))
print("Scoped collision count:", len(scoped_collisions))

for key, names in sorted(scoped_collisions.items()):
    print(key, ":", names)

# ============================================================
# INVALID FILES
# ============================================================

print("\nINVALID FILE AUDIT")
print("-" * 45)

print("Invalid files:", len(invalid_files))

for item in invalid_files[:30]:
    print(item["file"], ":", item["error"])

# ============================================================
# SAVE MACHINE-READABLE AUDIT REPORT
# ============================================================

report = {
    "source": "Cricsheet international JSON",
    "formats": FORMATS,
    "total_matches": total_matches,
    "total_innings": total_innings,
    "super_over_innings": super_over_innings,
    "format_gender": {
        f"{fmt}_{gender}": count
        for (fmt, gender), count in sorted(format_gender.items())
    },
    "unique_registry_names": len(registry_names),
    "unique_global_registry_ids": len(registry_id_names),
    "missing_registry_occurrences": sum(
        missing_player_entries.values()
    ),
    "missing_registry_names": dict(missing_player_entries),
    "missing_fields": dict(missing_fields),
    "duplicate_match_ids": {
        f"{fmt}_{match_id}": count
        for (fmt, match_id), count in duplicate_match_ids.items()
    },
    "global_identity_collisions": {
        identifier: names
        for identifier, names in global_collisions.items()
    },
    "scoped_identity_collisions": {
        f"{fmt}_{gender}_{identifier}": names
        for (fmt, gender, identifier), names in scoped_collisions.items()
    },
    "innings_per_team": {
        f"{fmt}_{count}": total
        for (fmt, count), total in sorted(innings_per_team.items())
    },
    "invalid_files": invalid_files,
}

output_path = BASE_DIR.parent / "international_identity_audit.json"

with output_path.open("w", encoding="utf-8") as file:
    json.dump(report, file, indent=2, ensure_ascii=False)

print("\nAUDIT REPORT SAVED")
print(output_path)

print("\n" + "=" * 65)
print("INTERNATIONAL AUDIT COMPLETED")
print("=" * 65)
