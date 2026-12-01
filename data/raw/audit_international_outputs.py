
import csv
import json
import math
from collections import Counter
from decimal import Decimal, InvalidOperation
from pathlib import Path


# ============================================================
# TCA INTERNATIONAL CRICKET — PROCESSED OUTPUT AUDIT
# Read-only audit. Does not modify source or processed CSVs.
# ============================================================

ROOT = Path(__file__).resolve().parent
PROCESSED_DIR = ROOT / "processed" / "international"
REPORT_PATH = ROOT / "processed" / "international_output_audit.json"

FORMATS = ("test", "odi", "t20i")
GENDERS = ("male", "female")

BALLS_PER_OVER = 6
RATE_TOLERANCE = Decimal("0.006")
OVERS_TOLERANCE = Decimal("0.001")

NUMERIC_FIELDS = {
    "batting": [
        "matches", "innings", "runs", "balls_faced",
        "average", "strike_rate", "fours", "sixes",
        "dismissals", "not_outs",
    ],
    "bowling": [
        "matches", "innings", "legal_balls", "overs",
        "runs_conceded", "wickets", "average",
        "economy", "strike_rate",
    ],
    "innings": [
        "innings_number", "runs", "wickets",
        "wicket_events", "legal_balls", "overs", "extras",
    ],
}


def read_csv(path):
    if not path.exists():
        raise FileNotFoundError(f"Missing CSV: {path}")

    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)

        if not reader.fieldnames:
            raise ValueError(f"Missing CSV header: {path}")

        return reader.fieldnames, list(reader)


def read_json(path):
    if not path.exists():
        raise FileNotFoundError(f"Missing JSON: {path}")

    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def decimal_value(value, label, allow_blank=False):
    if value is None or str(value).strip() == "":
        if allow_blank:
            return None
        raise ValueError(f"{label}: unexpected blank numeric value")

    try:
        result = Decimal(str(value).strip())
    except (InvalidOperation, ValueError):
        raise ValueError(f"{label}: invalid numeric value {value!r}")

    if not result.is_finite():
        raise ValueError(f"{label}: non-finite numeric value {value!r}")

    return result


def integer_value(value, label):
    number = decimal_value(value, label)

    if number != number.to_integral_value():
        raise ValueError(f"{label}: expected integer, got {value!r}")

    return int(number)


def check_columns(kind, fields, path, errors):
    missing = set(NUMERIC_FIELDS[kind]) - set(fields)

    if missing:
        errors.append(
            f"{path}: missing columns: {sorted(missing)}"
        )


def validate_numeric_rows(kind, rows, path, errors):
    for index, row in enumerate(rows, start=2):
        for field in NUMERIC_FIELDS[kind]:
            label = f"{path.name}, row {index}, {field}"

            try:
                value = decimal_value(
                    row.get(field),
                    label,
                    allow_blank=field in (
                        "average", "strike_rate", "economy"
                    ),
                )

                if value is not None and value < 0:
                    errors.append(f"{label}: negative value {value}")

            except ValueError as error:
                errors.append(str(error))


def check_close(actual, expected, tolerance, label, errors):
    if abs(actual - expected) > tolerance:
        errors.append(
            f"{label}: actual={actual}, expected={expected}"
        )


def expected_overs(legal_balls):
    completed_overs = legal_balls // BALLS_PER_OVER
    remaining_balls = legal_balls % BALLS_PER_OVER

    # Cricket notation: 12.3 means 12 overs and 3 balls.
    return Decimal(completed_overs) + (
        Decimal(remaining_balls) / Decimal(10)
    )


def check_player_rates(rows, kind, label, errors):
    for index, row in enumerate(rows, start=2):
        try:
            if kind == "batting":
                runs = integer_value(
                    row["runs"], f"{label} row {index} runs"
                )
                balls = integer_value(
                    row["balls_faced"],
                    f"{label} row {index} balls_faced",
                )
                dismissals = integer_value(
                    row["dismissals"],
                    f"{label} row {index} dismissals",
                )

                average = decimal_value(
                    row["average"],
                    f"{label} row {index} average",
                    allow_blank=True,
                )
                strike_rate = decimal_value(
                    row["strike_rate"],
                    f"{label} row {index} strike_rate",
                    allow_blank=True,
                )

                if dismissals > 0:
                    if average is None:
                        errors.append(
                            f"{label} row {index}: missing batting average"
                        )
                    else:
                        expected = Decimal(runs) / Decimal(dismissals)
                        check_close(
                            average, expected, RATE_TOLERANCE,
                            f"{label} row {index} batting average",
                            errors,
                        )
                elif average is not None:
                    errors.append(
                        f"{label} row {index}: average should be blank "
                        "when dismissals are zero"
                    )

                if balls > 0:
                    if strike_rate is None:
                        errors.append(
                            f"{label} row {index}: missing strike rate"
                        )
                    else:
                        expected = (
                            Decimal(runs) * Decimal(100) / Decimal(balls)
                        )
                        check_close(
                            strike_rate, expected, RATE_TOLERANCE,
                            f"{label} row {index} strike rate",
                            errors,
                        )
                elif strike_rate is not None:
                    errors.append(
                        f"{label} row {index}: strike rate should be blank "
                        "when balls faced are zero"
                    )

            elif kind == "bowling":
                legal_balls = integer_value(
                    row["legal_balls"],
                    f"{label} row {index} legal_balls",
                )
                runs_conceded = integer_value(
                    row["runs_conceded"],
                    f"{label} row {index} runs_conceded",
                )
                wickets = integer_value(
                    row["wickets"],
                    f"{label} row {index} wickets",
                )

                overs = decimal_value(
                    row["overs"], f"{label} row {index} overs"
                )
                average = decimal_value(
                    row["average"],
                    f"{label} row {index} average",
                    allow_blank=True,
                )
                economy = decimal_value(
                    row["economy"],
                    f"{label} row {index} economy",
                    allow_blank=True,
                )
                strike_rate = decimal_value(
                    row["strike_rate"],
                    f"{label} row {index} strike_rate",
                    allow_blank=True,
                )

                check_close(
                    overs,
                    expected_overs(legal_balls),
                    OVERS_TOLERANCE,
                    f"{label} row {index} bowling overs",
                    errors,
                )

                if wickets > 0:
                    if average is None or strike_rate is None:
                        errors.append(
                            f"{label} row {index}: missing bowling "
                            "average or strike rate"
                        )
                    else:
                        check_close(
                            average,
                            Decimal(runs_conceded) / Decimal(wickets),
                            RATE_TOLERANCE,
                            f"{label} row {index} bowling average",
                            errors,
                        )
                        check_close(
                            strike_rate,
                            Decimal(legal_balls) / Decimal(wickets),
                            RATE_TOLERANCE,
                            f"{label} row {index} bowling strike rate",
                            errors,
                        )
                elif average is not None or strike_rate is not None:
                    errors.append(
                        f"{label} row {index}: bowling average and "
                        "strike rate should be blank when wickets are zero"
                    )

                if legal_balls > 0:
                    if economy is None:
                        errors.append(
                            f"{label} row {index}: missing bowling economy"
                        )
                    else:
                        expected = (
                            Decimal(runs_conceded)
                            * Decimal(BALLS_PER_OVER)
                            / Decimal(legal_balls)
                        )
                        check_close(
                            economy, expected, RATE_TOLERANCE,
                            f"{label} row {index} bowling economy",
                            errors,
                        )
                elif economy is not None:
                    errors.append(
                        f"{label} row {index}: economy should be blank "
                        "when legal balls are zero"
                    )

        except (ValueError, KeyError) as error:
            errors.append(str(error))


def sum_field(rows, field, label, errors):
    total = 0

    for index, row in enumerate(rows, start=2):
        try:
            total += integer_value(
                row[field], f"{label} row {index} {field}"
            )
        except (ValueError, KeyError) as error:
            errors.append(str(error))

    return total


def audit_group(fmt, gender):
    folder = PROCESSED_DIR / fmt / gender
    errors = []
    checks = []

    batting_path = folder / "batting.csv"
    bowling_path = folder / "bowling.csv"
    innings_path = folder / "innings.csv"
    quality_path = folder / "data_quality.json"

    try:
        batting_fields, batting = read_csv(batting_path)
        bowling_fields, bowling = read_csv(bowling_path)
        innings_fields, innings = read_csv(innings_path)
        quality = read_json(quality_path)
    except Exception as error:
        return {
            "format": fmt,
            "gender": gender,
            "status": "FAIL",
            "errors": [str(error)],
            "checks": [],
        }

    check_columns("batting", batting_fields, batting_path, errors)
    check_columns("bowling", bowling_fields, bowling_path, errors)
    check_columns("innings", innings_fields, innings_path, errors)

    validate_numeric_rows("batting", batting, batting_path, errors)
    validate_numeric_rows("bowling", bowling, bowling_path, errors)
    validate_numeric_rows("innings", innings, innings_path, errors)

    check_player_rates(batting, "batting", str(batting_path), errors)
    check_player_rates(bowling, "bowling", str(bowling_path), errors)

    # --------------------------------------------------------
    # DUPLICATE ID AND KEY CHECKS
    # --------------------------------------------------------

    for label, rows, key in (
        ("batting", batting, "player_id"),
        ("bowling", bowling, "player_id"),
    ):
        ids = [row.get(key, "").strip() for row in rows]
        duplicates = [
            value for value, count in Counter(ids).items()
            if value and count > 1
        ]

        if duplicates:
            errors.append(
                f"{label}: duplicate player IDs: {duplicates[:10]}"
            )

    innings_keys = [
        (row.get("match_id", ""), row.get("innings_number", ""))
        for row in innings
    ]

    duplicate_innings = [
        key for key, count in Counter(innings_keys).items()
        if count > 1
    ]

    if duplicate_innings:
        errors.append(
            f"innings: duplicate match/innings keys: "
            f"{duplicate_innings[:10]}"
        )

    # --------------------------------------------------------
    # FORMAT, GENDER AND SUPER OVER CHECKS
    # --------------------------------------------------------

    for index, row in enumerate(innings, start=2):
        if row.get("format", "").strip().lower() != fmt:
            errors.append(
                f"innings row {index}: incorrect format "
                f"{row.get('format')!r}"
            )

        if row.get("gender", "").strip().lower() != gender:
            errors.append(
                f"innings row {index}: incorrect gender "
                f"{row.get('gender')!r}"
            )

        if row.get("super_over", "").strip().lower() not in (
            "false", "0"
        ):
            errors.append(
                f"innings row {index}: Super Over record found "
                "in standard innings CSV"
            )

    # --------------------------------------------------------
    # QUALITY REPORT COUNTERS
    # --------------------------------------------------------

    metrics = quality.get("metrics", {})

    report_expectations = {
        "source_files": quality.get("source_files"),
        "processed_matches": quality.get("processed_matches"),
        "invalid_matches": quality.get("invalid_matches"),
    }

    expected_source_counts = {
        ("test", "male"): 905,
        ("test", "female"): 24,
        ("odi", "male"): 2626,
        ("odi", "female"): 620,
        ("t20i", "male"): 3657,
        ("t20i", "female"): 2250,
    }

    expected_files = expected_source_counts[(fmt, gender)]

    if report_expectations["source_files"] != expected_files:
        errors.append(
            f"source_files: {report_expectations['source_files']} "
            f"!= expected {expected_files}"
        )

    if report_expectations["processed_matches"] != expected_files:
        errors.append(
            "processed_matches does not equal expected source count"
        )

    if report_expectations["invalid_matches"] != 0:
        errors.append("Quality report has invalid matches")

    # --------------------------------------------------------
    # INDEPENDENT CSV-TO-CSV RECONCILIATION
    # --------------------------------------------------------

    batting_runs = sum_field(
        batting, "runs", "batting", errors
    )
    batting_dismissals = sum_field(
        batting, "dismissals", "batting", errors
    )

    bowling_wickets = sum_field(
        bowling, "wickets", "bowling", errors
    )

    innings_runs = sum_field(
        innings, "runs", "innings", errors
    )
    innings_extras = sum_field(
        innings, "extras", "innings", errors
    )
    innings_wickets = sum_field(
        innings, "wickets", "innings", errors
    )
    innings_wicket_events = sum_field(
        innings, "wicket_events", "innings", errors
    )
    innings_legal_balls = sum_field(
        innings, "legal_balls", "innings", errors
    )

    reconciliations = [
        (
            "Batting runs + extras = innings runs",
            batting_runs + innings_extras,
            innings_runs,
        ),
        (
            "Batting dismissals = innings dismissals",
            batting_dismissals,
            innings_wickets,
        ),
        (
            "Bowling wickets = reported bowler wickets",
            bowling_wickets,
            metrics.get("included_bowler_wickets"),
        ),
        (
            "Innings rows = reported included innings",
            len(innings),
            metrics.get("included_innings"),
        ),
        (
            "Legal balls = reported included legal balls",
            innings_legal_balls,
            metrics.get("included_legal_balls"),
        ),
        (
            "Wicket events = reported included wicket events",
            innings_wicket_events,
            metrics.get("included_wicket_events"),
        ),
        (
            "Dismissals = reported included dismissals",
            innings_wickets,
            metrics.get("included_dismissals"),
        ),
        (
            "Extras = reported included extras",
            innings_extras,
            metrics.get("included_extras"),
        ),
    ]

    for name, actual, expected in reconciliations:
        if expected is None:
            errors.append(f"{name}: missing quality metric")
        elif actual != expected:
            errors.append(
                f"{name}: CSV={actual}, quality report={expected}"
            )
        else:
            checks.append(name)

    # --------------------------------------------------------
    # PLAYER ROW COUNT CHECKS
    # --------------------------------------------------------

    expected_batting_players = quality.get("batting_players")
    expected_bowling_players = quality.get("bowling_players")

    if len(batting) != expected_batting_players:
        errors.append(
            f"Batting player count: CSV={len(batting)}, "
            f"report={expected_batting_players}"
        )
    else:
        checks.append("Batting player row count")

    if len(bowling) != expected_bowling_players:
        errors.append(
            f"Bowling player count: CSV={len(bowling)}, "
            f"report={expected_bowling_players}"
        )
    else:
        checks.append("Bowling player row count")

    return {
        "format": fmt,
        "gender": gender,
        "status": "PASS" if not errors else "FAIL",
        "source_files": expected_files,
        "batting_players": len(batting),
        "bowling_players": len(bowling),
        "innings_records": len(innings),
        "batting_runs": batting_runs,
        "innings_runs": innings_runs,
        "extras": innings_extras,
        "dismissals": innings_wickets,
        "wicket_events": innings_wicket_events,
        "bowler_wickets": bowling_wickets,
        "checks_passed": checks,
        "errors": errors,
    }


def main():
    print("=" * 70)
    print("TCA INTERNATIONAL PROCESSED OUTPUT AUDIT")
    print("=" * 70)

    if not PROCESSED_DIR.exists():
        raise FileNotFoundError(
            f"Processed international directory missing: {PROCESSED_DIR}"
        )

    results = []

    for fmt in FORMATS:
        for gender in GENDERS:
            print(f"\nAuditing {fmt.upper()} / {gender.upper()}")

            result = audit_group(fmt, gender)
            results.append(result)

            print(f"Status: {result['status']}")
            print(f"Checks passed: {len(result.get('checks_passed', []))}")

            for error in result.get("errors", []):
                print(f"  FAIL: {error}")

    passed = sum(r["status"] == "PASS" for r in results)
    failed = len(results) - passed

    report = {
        "audit": "TCA International Processed Output Audit",
        "read_only": True,
        "groups_audited": len(results),
        "groups_passed": passed,
        "groups_failed": failed,
        "overall_status": "PASS" if failed == 0 else "FAIL",
        "results": results,
    }

    REPORT_PATH.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8",
    )

    print("\n" + "=" * 70)
    print("FINAL AUDIT RESULT")
    print("=" * 70)
    print(f"Groups audited: {len(results)}")
    print(f"Groups passed: {passed}")
    print(f"Groups failed: {failed}")
    print(f"Overall status: {report['overall_status']}")
    print(f"Report: {REPORT_PATH}")

    if failed:
        raise SystemExit(
            "\nAUDIT FAILED. Review the errors before using these datasets."
        )

    print("\nALL SIX PROCESSED OUTPUT GROUPS PASSED.")


if __name__ == "__main__":
    main()
