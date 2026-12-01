
import "server-only";

import fs from "node:fs/promises";
import path from "node:path";

/* =========================================================
   TCA MATCH INTELLIGENCE ENGINE
   Source: Cricsheet ball-by-ball JSON
   Supports: IPL + International cricket
   ========================================================= */

export type CricketFormat = "IPL" | "INTERNATIONAL" | "ALL";

export type MatchPhase = "Powerplay" | "Middle" | "Death";

export type PhaseRecord = {
  phase: MatchPhase;
  innings: number;
  runs: number;
  wickets: number;
  balls: number;
  overs: number;
  runRate: number;
};

export type MatchupRecord = {
  batter: string;
  bowler: string;
  matches: number;
  innings: number;
  runs: number;
  balls: number;
  dismissals: number;
  strikeRate: number;
  average: number | null;
  bowlerRuns: number;
  economy: number;
};

export type PlayerPhaseRecord = {
  player: string;
  phase: MatchPhase;
  battingRuns: number;
  battingBalls: number;
  battingDismissals: number;
  battingStrikeRate: number;
  bowlingRuns: number;
  bowlingBalls: number;
  bowlingWickets: number;
  bowlingEconomy: number;
};

export type IntelligenceSummary = {
  player: string;
  source: string;
  batting: {
    runs: number;
    balls: number;
    dismissals: number;
    strikeRate: number;
  };
  bowling: {
    runs: number;
    balls: number;
    wickets: number;
    economy: number;
  };
  phases: PlayerPhaseRecord[];
};

type Delivery = {
  batter: string;
  bowler: string;
  non_striker?: string;
  runs: {
    batter: number;
    extras: number;
    total: number;
  };
  extras?: Record<string, number>;
  wickets?: Array<{
    kind: string;
    player_out: string;
  }>;
};

type Innings = {
  team: string;
  overs: Array<{
    over: number;
    deliveries: Delivery[];
  }>;
};

type CricsheetMatch = {
  info?: {
    teams?: string[];
    match_type?: string;
    gender?: string;
    season?: string | number;
  };
  innings?: Innings[];
};

type MatchupAccumulator = {
  batter: string;
  bowler: string;
  matches: Set<string>;
  innings: Set<string>;
  runs: number;
  balls: number;
  dismissals: number;
  bowlerRuns: number;
  legalBalls: number;
};

type PhaseAccumulator = {
  battingRuns: number;
  battingBalls: number;
  battingDismissals: number;
  bowlingRuns: number;
  bowlingBalls: number;
  bowlingWickets: number;
};

type FileRecord = {
  filePath: string;
  source: "IPL" | "INTERNATIONAL";
};

const PHASES: MatchPhase[] = [
  "Powerplay",
  "Middle",
  "Death",
];

const EMPTY_PHASE = (): PhaseAccumulator => ({
  battingRuns: 0,
  battingBalls: 0,
  battingDismissals: 0,
  bowlingRuns: 0,
  bowlingBalls: 0,
  bowlingWickets: 0,
});

let cachedFiles: FileRecord[] | null = null;

let cachedMatchups:
  | Map<string, MatchupAccumulator>
  | null = null;

let cachedPlayerPhases:
  | Map<string, Map<MatchPhase, PhaseAccumulator>>
  | null = null;

let cachedPlayerTotals:
  | Map<
      string,
      {
        battingRuns: number;
        battingBalls: number;
        battingDismissals: number;
        bowlingRuns: number;
        bowlingBalls: number;
        bowlingWickets: number;
        sources: Set<string>;
      }
    >
  | null = null;

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function safeNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function getPhase(overNumber: number): MatchPhase {
  if (overNumber < 6) return "Powerplay";
  if (overNumber < 15) return "Middle";
  return "Death";
}

function isLegalDelivery(delivery: Delivery): boolean {
  const extras = delivery.extras ?? {};

  return (
    safeNumber(extras.wides) === 0 &&
    safeNumber(extras.noballs) === 0
  );
}

function getBowlerRuns(delivery: Delivery): number {
  const extras = delivery.extras ?? {};

  return (
    safeNumber(delivery.runs?.batter) +
    safeNumber(extras.wides) +
    safeNumber(extras.noballs)
  );
}

function getWicketsAgainstBowler(delivery: Delivery): number {
  const excludedDismissals = new Set([
    "run out",
    "retired hurt",
    "obstructing the field",
    "retired out",
  ]);

  return (delivery.wickets ?? []).filter(
    (wicket) => !excludedDismissals.has(wicket.kind),
  ).length;
}

function getMatchKey(filePath: string): string {
  return path.basename(filePath, ".json");
}

async function collectJsonFiles(
  directory: string,
  source: "IPL" | "INTERNATIONAL",
): Promise<FileRecord[]> {
  const results: FileRecord[] = [];

  async function walk(currentDirectory: string): Promise<void> {
    let entries;

    try {
      entries = await fs.readdir(currentDirectory, {
        withFileTypes: true,
      });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(
        currentDirectory,
        entry.name,
      );

      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (
        entry.isFile() &&
        entry.name.toLowerCase().endsWith(".json")
      ) {
        results.push({
          filePath: fullPath,
          source,
        });
      }
    }
  }

  await walk(directory);

  return results;
}

async function getSourceFiles(): Promise<FileRecord[]> {
  if (cachedFiles) return cachedFiles;

  const root = path.join(process.cwd(), "data", "raw");

  const [iplFiles, internationalFiles] = await Promise.all([
    collectJsonFiles(path.join(root, "ipl"), "IPL"),
    collectJsonFiles(
      path.join(root, "international"),
      "INTERNATIONAL",
    ),
  ]);

  cachedFiles = [...iplFiles, ...internationalFiles];

  return cachedFiles;
}

function getInningsToProcess(
  match: CricsheetMatch,
): Innings[] {
  const innings = match.innings ?? [];
  const matchType = (
    match.info?.match_type ?? ""
  ).toUpperCase();

  // Exclude Super Overs from standard match statistics.
  if (["T20", "T20I", "ODI", "ODM"].includes(matchType)) {
    return innings.slice(0, 2);
  }

  if (["TEST", "MDM"].includes(matchType)) {
    return innings.slice(0, 4);
  }

  return innings;
}

function addPlayerPhase(
  map: Map<string, Map<MatchPhase, PhaseAccumulator>>,
  player: string,
  phase: MatchPhase,
): PhaseAccumulator {
  const key = normalizeName(player);

  if (!map.has(key)) {
    map.set(key, new Map());
  }

  const playerPhases = map.get(key)!;

  if (!playerPhases.has(phase)) {
    playerPhases.set(phase, EMPTY_PHASE());
  }

  return playerPhases.get(phase)!;
}

async function buildIntelligenceIndex(): Promise<void> {
  if (
    cachedMatchups &&
    cachedPlayerPhases &&
    cachedPlayerTotals
  ) {
    return;
  }

  const files = await getSourceFiles();

  const matchups = new Map<
    string,
    MatchupAccumulator
  >();

  const playerPhases = new Map<
    string,
    Map<MatchPhase, PhaseAccumulator>
  >();

  const playerTotals = new Map<
    string,
    {
      battingRuns: number;
      battingBalls: number;
      battingDismissals: number;
      bowlingRuns: number;
      bowlingBalls: number;
      bowlingWickets: number;
      sources: Set<string>;
    }
  >();

  function getPlayerTotal(player: string) {
    const key = normalizeName(player);

    if (!playerTotals.has(key)) {
      playerTotals.set(key, {
        battingRuns: 0,
        battingBalls: 0,
        battingDismissals: 0,
        bowlingRuns: 0,
        bowlingBalls: 0,
        bowlingWickets: 0,
        sources: new Set(),
      });
    }

    return playerTotals.get(key)!;
  }

  for (const file of files) {
    let match: CricsheetMatch;

    try {
      const content = await fs.readFile(
        file.filePath,
        "utf8",
      );

      match = JSON.parse(content) as CricsheetMatch;
    } catch {
      continue;
    }

    const matchId = getMatchKey(file.filePath);
    const inningsList = getInningsToProcess(match);

    for (let inningsIndex = 0;
      inningsIndex < inningsList.length;
      inningsIndex++
    ) {
      const innings = inningsList[inningsIndex];

      const inningsKey = `${matchId}-${inningsIndex + 1}`;

      for (const over of innings.overs ?? []) {
        const phase = getPhase(over.over);

        for (const delivery of over.deliveries ?? []) {
          const batter = delivery.batter;
          const bowler = delivery.bowler;

          if (!batter || !bowler || !delivery.runs) {
            continue;
          }

          const batterRuns = safeNumber(
            delivery.runs.batter,
          );

          const bowlerRuns = getBowlerRuns(delivery);

          const legal = isLegalDelivery(delivery);

          const wickets = delivery.wickets ?? [];

          const batterDismissals = wickets.filter(
            (wicket) =>
              normalizeName(wicket.player_out) ===
              normalizeName(batter),
          ).length;

          const bowlerWickets =
            getWicketsAgainstBowler(delivery);

          const batterTotal = getPlayerTotal(batter);
          const bowlerTotal = getPlayerTotal(bowler);

          batterTotal.sources.add(file.source);
          bowlerTotal.sources.add(file.source);

          // Batting totals
          batterTotal.battingRuns += batterRuns;

          if (safeNumber(delivery.extras?.wides) === 0) {
            batterTotal.battingBalls += 1;
          }

          batterTotal.battingDismissals +=
            batterDismissals;

          // Bowling totals
          bowlerTotal.bowlingRuns += bowlerRuns;

          if (legal) {
            bowlerTotal.bowlingBalls += 1;
          }

          bowlerTotal.bowlingWickets += bowlerWickets;

          // Phase totals
          const batterPhase = addPlayerPhase(
            playerPhases,
            batter,
            phase,
          );

          batterPhase.battingRuns += batterRuns;

          if (safeNumber(delivery.extras?.wides) === 0) {
            batterPhase.battingBalls += 1;
          }

          batterPhase.battingDismissals +=
            batterDismissals;

          const bowlerPhase = addPlayerPhase(
            playerPhases,
            bowler,
            phase,
          );

          bowlerPhase.bowlingRuns += bowlerRuns;

          if (legal) {
            bowlerPhase.bowlingBalls += 1;
          }

          bowlerPhase.bowlingWickets += bowlerWickets;

          // Batter vs Bowler matchup
          const matchupKey =
            `${normalizeName(batter)}::${normalizeName(bowler)}`;

          if (!matchups.has(matchupKey)) {
            matchups.set(matchupKey, {
              batter,
              bowler,
              matches: new Set(),
              innings: new Set(),
              runs: 0,
              balls: 0,
              dismissals: 0,
              bowlerRuns: 0,
              legalBalls: 0,
            });
          }

          const matchup = matchups.get(matchupKey)!;

          matchup.matches.add(matchId);
          matchup.innings.add(inningsKey);
          matchup.runs += batterRuns;
          matchup.bowlerRuns += bowlerRuns;
          matchup.dismissals += batterDismissals;

          // A wide is not a batter ball faced.
          if (safeNumber(delivery.extras?.wides) === 0) {
            matchup.balls += 1;
          }

          if (legal) {
            matchup.legalBalls += 1;
          }
        }
      }
    }
  }

  cachedMatchups = matchups;
  cachedPlayerPhases = playerPhases;
  cachedPlayerTotals = playerTotals;
}

/* =========================================================
   PUBLIC FUNCTIONS
   ========================================================= */

export async function getBatterBowlerMatchup(
  batterName: string,
  bowlerName: string,
  format: CricketFormat = "ALL",
): Promise<MatchupRecord | null> {
  await buildIntelligenceIndex();

  const key =
    `${normalizeName(batterName)}::${normalizeName(bowlerName)}`;

  const record = cachedMatchups!.get(key);

  if (!record) return null;

  // The current index combines sources. Format-specific
  // filtering is added in the next engine iteration.
  void format;

  return {
    batter: record.batter,
    bowler: record.bowler,
    matches: record.matches.size,
    innings: record.innings.size,
    runs: record.runs,
    balls: record.balls,
    dismissals: record.dismissals,
    strikeRate:
      record.balls > 0
        ? Number(
            ((record.runs / record.balls) * 100).toFixed(2),
          )
        : 0,
    average:
      record.dismissals > 0
        ? Number(
            (record.runs / record.dismissals).toFixed(2),
          )
        : null,
    bowlerRuns: record.bowlerRuns,
    economy:
      record.legalBalls > 0
        ? Number(
            (
              (record.bowlerRuns / record.legalBalls) *
              6
            ).toFixed(2),
          )
        : 0,
  };
}

export async function getPlayerPhaseAnalysis(
  playerName: string,
): Promise<PlayerPhaseRecord[]> {
  await buildIntelligenceIndex();

  const phases = cachedPlayerPhases!.get(
    normalizeName(playerName),
  );

  if (!phases) return [];

  return PHASES.map((phase) => {
    const record = phases.get(phase) ?? EMPTY_PHASE();

    return {
      player: playerName,
      phase,
      battingRuns: record.battingRuns,
      battingBalls: record.battingBalls,
      battingDismissals: record.battingDismissals,
      battingStrikeRate:
        record.battingBalls > 0
          ? Number(
              (
                (record.battingRuns /
                  record.battingBalls) *
                100
              ).toFixed(2),
            )
          : 0,
      bowlingRuns: record.bowlingRuns,
      bowlingBalls: record.bowlingBalls,
      bowlingWickets: record.bowlingWickets,
      bowlingEconomy:
        record.bowlingBalls > 0
          ? Number(
              (
                (record.bowlingRuns /
                  record.bowlingBalls) *
                6
              ).toFixed(2),
            )
          : 0,
    };
  });
}

export async function getPlayerIntelligenceSummary(
  playerName: string,
): Promise<IntelligenceSummary | null> {
  await buildIntelligenceIndex();

  const record = cachedPlayerTotals!.get(
    normalizeName(playerName),
  );

  if (!record) return null;

  return {
    player: playerName,
    source: [...record.sources].join(" + "),
    batting: {
      runs: record.battingRuns,
      balls: record.battingBalls,
      dismissals: record.battingDismissals,
      strikeRate:
        record.battingBalls > 0
          ? Number(
              (
                (record.battingRuns /
                  record.battingBalls) *
                100
              ).toFixed(2),
            )
          : 0,
    },
    bowling: {
      runs: record.bowlingRuns,
      balls: record.bowlingBalls,
      wickets: record.bowlingWickets,
      economy:
        record.bowlingBalls > 0
          ? Number(
              (
                (record.bowlingRuns /
                  record.bowlingBalls) *
                6
              ).toFixed(2),
            )
          : 0,
    },
    phases: await getPlayerPhaseAnalysis(playerName),
  };
}

/* =========================================================
   DATASET STATUS
   ========================================================= */

export async function getMatchIntelligenceDatasetStatus() {
  const files = await getSourceFiles();

  return {
    totalFiles: files.length,
    iplFiles: files.filter(
      (file) => file.source === "IPL",
    ).length,
    internationalFiles: files.filter(
      (file) => file.source === "INTERNATIONAL",
    ).length,
    source: "Cricsheet ball-by-ball JSON",
  };
}
