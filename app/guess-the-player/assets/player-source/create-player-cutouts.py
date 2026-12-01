
from pathlib import Path
from rembg import remove

SOURCE = Path("assets/player-source")
OUTPUT = Path("public/images/guess-player/players")

OUTPUT.mkdir(parents=True, exist_ok=True)

if not SOURCE.exists():
    raise SystemExit(
        "Create assets/player-source and add permitted player photos first."
    )

files = list(SOURCE.glob("*.jpg")) + list(SOURCE.glob("*.jpeg")) + list(SOURCE.glob("*.png"))

if not files:
    raise SystemExit("No player photos found in assets/player-source.")

for source in files:
    try:
        original = source.read_bytes()
        transparent = remove(original)

        destination = OUTPUT / f"{source.stem}.png"
        destination.write_bytes(transparent)

        print(f"Created: {destination}")
    except Exception as error:
        print(f"Failed: {source.name} — {error}")

print("Finished processing player photos.")
