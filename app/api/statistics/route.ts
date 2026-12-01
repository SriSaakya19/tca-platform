import { NextResponse } from "next/server";
import {
  getAllCricketStatistics,
  type CricketFormat,
  type FormatStatistics,
  type BattingRecord,
  type BowlingRecord,
  type InningsRecord,
} from "@/lib/statistics";

type ApiFormat = CricketFormat | "ALL";

const FORMATS: CricketFormat[] = ["TEST", "ODI", "T20I", "IPL"];

function numeric(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function qualityNumber(stats: FormatStatistics, ...keys: string[]): number {
  const quality = stats.quality as Record<string, unknown>;
  const metrics =
    quality.metrics && typeof quality.metrics === "object"
      ? (quality.metrics as Record<string, unknown>)
      : {};

  for (const key of keys) {
    const value = quality[key] ?? metrics[key];
    if (value !== undefined && value !== null) return numeric(value);
  }

  return 0;
}

function getDeliveries(stats: FormatStatistics): number {
  return qualityNumber(
    stats,
    "included_deliveries",
    "deliveries_processed",
    "deliveries"
  ) || numeric(stats.summary.deliveries);
}

function aggregateBatting(records: BattingRecord[]): BattingRecord[] {
  const grouped = new Map<string, BattingRecord>();

  for (const record of records) {
    const key = record.player_id || record.player;

    const current = grouped.get(key);

    if (!current) {
      grouped.set(key, { ...record });
      continue;
    }

    current.matches += record.matches;
    current.innings += record.innings;
    current.runs += record.runs;
    current.balls_faced += record.balls_faced;
    current.fours += record.fours;
    current.sixes += record.sixes;
    current.dismissals += record.dismissals;
    current.not_outs += record.not_outs;
  }

  return Array.from(grouped.values())
    .map((player) => ({
      ...player,
      average:
        player.dismissals > 0
          ? player.runs / player.dismissals
          : null,
      strike_rate:
        player.balls_faced > 0
          ? (player.runs / player.balls_faced) * 100
          : null,
    }))
    .sort((a, b) => b.runs - a.runs);
}

function aggregateBowling(records: BowlingRecord[]): BowlingRecord[] {
  const grouped = new Map<string, BowlingRecord>();

  for (const record of records) {
    const key = record.player_id || record.player;

    const current = grouped.get(key);

    if (!current) {
      grouped.set(key, { ...record });
      continue;
    }

    current.matches += record.matches;
    current.innings += record.innings;
    current.legal_balls += record.legal_balls;
    current.runs_conceded += record.runs_conceded;
    current.wickets += record.wickets;
  }

  return Array.from(grouped.values())
    .map((player) => ({
      ...player,
      overs:
        Math.floor(player.legal_balls / 6) +
        (player.legal_balls % 6) / 10,
      average:
        player.wickets > 0
          ? player.runs_conceded / player.wickets
          : null,
      economy:
        player.legal_balls > 0
          ? (player.runs_conceded * 6) / player.legal_balls
          : null,
      strike_rate:
        player.wickets > 0
          ? player.legal_balls / player.wickets
          : null,
    }))
    .sort((a, b) => b.wickets - a.wickets);
}

function uniqueIds(records: { player_id: string }[]): Set<string> {
  return new Set(records.map((record) => record.player_id));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedFormat = (
      searchParams.get("format") ?? "IPL"
    ).toUpperCase() as ApiFormat;

    if (requestedFormat !== "ALL" && !FORMATS.includes(requestedFormat)) {
      return NextResponse.json(
        { success: false, error: "Unsupported cricket format." },
        { status: 400 }
      );
    }

    const allStatistics = await getAllCricketStatistics();

    if (requestedFormat !== "ALL") {
      const format = requestedFormat as CricketFormat;
      const statistics = allStatistics.male[format];
      const quality = statistics.quality as Record<string, unknown>;

      const sourceFiles = numeric(quality.source_files);
      const processedMatches = numeric(
        quality.successfully_processed_matches ??
          quality.processed_matches ??
          sourceFiles
      );

      const seasons =
        format === "IPL"
          ? Array.from(
              new Set(
                statistics.innings
                  .map((item) => item.season)
                  .filter((season): season is string => Boolean(season))
              )
            ).sort((a, b) => Number(b) - Number(a))
          : [];

      return NextResponse.json({
        success: true,
        format,
        gender: "male",
        source:
          typeof quality.source === "string"
            ? quality.source
            : `Cricsheet processed men's ${format} dataset`,
        summary: {
          ...statistics.summary,
          deliveries: getDeliveries(statistics),
        },
        seasons,
        batting: statistics.batting,
        bowling: statistics.bowling,
        innings: statistics.innings,
        dataQuality: {
          sourceFiles,
          processedMatches,
          deliveries: getDeliveries(statistics),
          invalid_matches: numeric(quality.invalid_matches),
          duplicateDeliveryKeys: numeric(
            quality.duplicate_delivery_keys
          ),
          unresolvedPlayerNames: numeric(
            quality.unresolved_player_names
          ),
          superOverInningsExcluded: numeric(
            quality.super_over_innings_excluded
          ),
        },
      });
    }

    const selected = FORMATS.map(
      (format) => allStatistics.male[format]
    );

    const batting = aggregateBatting(
      selected.flatMap((item) => item.batting)
    );

    const bowling = aggregateBowling(
      selected.flatMap((item) => item.bowling)
    );

    const innings: InningsRecord[] = selected.flatMap((item) =>
      item.innings.map((entry) => ({
        ...entry,
        season:
          entry.season ??
          entry.date?.slice(0, 4) ??
          entry.format ??
          item.format,
        format: item.format,
      }))
    );

    const battingIds = uniqueIds(batting);
    const bowlingIds = uniqueIds(bowling);
    const allPlayerIds = new Set([...battingIds, ...bowlingIds]);

    const summary = {
      matches: selected.reduce(
        (sum, item) => sum + item.summary.matches,
        0
      ),
      innings: selected.reduce(
        (sum, item) => sum + item.summary.innings,
        0
      ),
      deliveries: selected.reduce(
        (sum, item) => sum + getDeliveries(item),
        0
      ),
      players: allPlayerIds.size,
      battingPlayers: battingIds.size,
      bowlingPlayers: bowlingIds.size,
      totalRuns: selected.reduce(
        (sum, item) => sum + item.summary.totalRuns,
        0
      ),
      totalWickets: selected.reduce(
        (sum, item) => sum + item.summary.totalWickets,
        0
      ),
    };

    const dataQuality = {
      sourceFiles: selected.reduce(
        (sum, item) => sum + qualityNumber(item, "source_files"),
        0
      ),
      processedMatches: selected.reduce(
        (sum, item) =>
          sum +
          qualityNumber(
            item,
            "successfully_processed_matches",
            "processed_matches",
            "source_files"
          ),
        0
      ),
      deliveries: summary.deliveries,
      invalid_matches: selected.reduce(
        (sum, item) => sum + qualityNumber(item, "invalid_matches"),
        0
      ),
      duplicateDeliveryKeys: selected.reduce(
        (sum, item) =>
          sum + qualityNumber(item, "duplicate_delivery_keys"),
        0
      ),
      unresolvedPlayerNames: selected.reduce(
        (sum, item) =>
          sum + qualityNumber(item, "unresolved_player_names"),
        0
      ),
      superOverInningsExcluded: selected.reduce(
        (sum, item) =>
          sum + qualityNumber(item, "super_over_innings_excluded"),
        0
      ),
    };

    return NextResponse.json({
      success: true,
      format: "ALL",
      gender: "male",
      source:
        "Cricsheet processed men's TEST, ODI, T20I and IPL datasets",
      summary,
      seasons: [],
      batting,
      bowling,
      innings,
      dataQuality,
    });
  } catch (error) {
    console.error("TCA Statistics API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load men's cricket statistics.",
        details:
          error instanceof Error
            ? error.message
            : "Unknown statistics error",
      },
      { status: 500 }
    );
  }
}
