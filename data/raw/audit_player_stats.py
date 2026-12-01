import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parent.parent
AUDIT_SCRIPT = PROJECT / "scripts" / "audit-player-matches.ts"
REPORT = PROJECT / "player-match-report.csv"

def main():
    if not AUDIT_SCRIPT.exists():
        raise FileNotFoundError(
            f"TypeScript audit script not found: {AUDIT_SCRIPT}"
        )

    print("\nTCA PLAYER IDENTITY AUDIT")
    print("=" * 55)
    print("Running the canonical TypeScript identity resolver...\n")

    result = subprocess.run(
        ["npx", "tsx", str(AUDIT_SCRIPT)],
        cwd=PROJECT,
        text=True
    )

    if result.returncode != 0:
        print("\nAudit failed. Check the TypeScript output above.")
        sys.exit(result.returncode)

    if not REPORT.exists():
        raise FileNotFoundError(
            "The audit ran, but player-match-report.csv was not generated."
        )

    print("\n" + "=" * 55)
    print("TCA PLAYER IDENTITY AUDIT COMPLETED")
    print(f"Report: {REPORT}")
    print("No source statistics were modified.")

if __name__ == "__main__":
    main()
