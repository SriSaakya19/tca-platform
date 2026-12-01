import fs from "node:fs/promises";
import path from "node:path";

/* ============================================
   TCA CRICKET STATISTICS ENGINE
   Men's TEST | ODI | T20I | IPL
============================================ */

export type CricketFormat = "TEST" | "ODI" | "T20I" | "IPL";

export type BattingRecord = {
  player_id: string;
  player: string;
  matches: number;
  innings: number;
  runs: number;
  balls_faced: number;
  average: number | null;
  strike_rate: number | null;
  fours: number;
  sixes: number;
  dismissals: number;
  not_outs: number;
};

export type BowlingRecord = {
  player_id: string;
  player: string;
  matches: number;
  innings: number;
  legal_balls: number;
  overs: number | null;
  runs_conceded: number;
  wickets: number;
  average: number | null;
  economy: number | null;
  strike_rate: number | null;
  dismissal_types?: string;
};

export type InningsRecord = {
  match_id: string;
  season?: string | null;
  innings_number: number;
  team: string;
  runs: number;
  wickets: number;
  legal_balls: number;
  overs: number | null;
  extras: number;
  date?: string | null;
  format?: string;
  super_over?: boolean;
};

export type StatisticsSummary = {
  matches: number;
  innings: number;
  deliveries: number;
  players: number;
  battingPlayers: number;
  bowlingPlayers: number;
  totalRuns: number;
  totalWickets: number;
};

export type DataQuality = {
  source?: string;
  source_files?: number;
  successfully_processed_matches?: number;
  processed_matches?: number;
  invalid_matches?: number;
  deliveries_processed?: number;
  duplicate_delivery_keys?: number;
  unresolved_player_names?: number;
  super_over_innings_excluded?: number;
  metrics?: Record<string, unknown>;
  [key: string]: unknown;
};

export type FormatStatistics = {
  format: CricketFormat;
  gender: "male";
  batting: BattingRecord[];
  bowling: BowlingRecord[];
  innings: InningsRecord[];
  quality: DataQuality;
  summary: StatisticsSummary;
};

export type IPLStatistics = FormatStatistics & {
  format: "IPL";
  seasons: string[];
};

export type AllCricketStatistics = {
  male: Record<CricketFormat, FormatStatistics>;
};

/* ============================================
   PATHS
============================================ */

const DATA_DIR = path.join(
  process.cwd(),
  "data",
  "raw",
  "processed"
);

const INTERNATIONAL_DIR = path.join(
  DATA_DIR,
  "international"
);

const FORMAT_DIRECTORY: Record<
  Exclude<CricketFormat, "IPL">,
  string
> = {
  TEST: "test",
  ODI: "odi",
  T20I: "t20i",
};

/* ============================================
   CSV PARSER
============================================ */

function parseCSV(content: string): Record<string, string>[] {
  const clean = content.replace(/^\uFEFF/, "");

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let insideQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const character = clean[i];

    if (character === '"') {
      if (insideQuotes && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (character === "," && !insideQuotes) {
      row.push(field);
      field = "";
      continue;
    }

    if (
      (character === "\n" || character === "\r") &&
      !insideQuotes
    ) {
      if (character === "\r" && clean[i + 1] === "\n") {
        i++;
      }

      row.push(field);
      field = "";

      if (row.some((value) => value.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      continue;
    }

    field += character;
  }

  row.push(field);

  if (row.some((value) => value.trim() !== "")) {
    rows.push(row);
  }

  if (rows.length === 0) {
    return [];
  }

  const headers = rows[0].map((header) => header.trim());

  return rows.slice(1).map((values) => {
    const record: Record<string, string> = {};

    headers.forEach((header, index) => {
      record[header] = (values[index] ?? "").trim();
    });

    return record;
  });
}

/* ============================================
   VALIDATION HELPERS
============================================ */

function requiredText(
  row: Record<string, string>,
  column: string
): string {
  const value = row[column]?.trim();

  if (!value) {
    throw new Error(
      `Missing required text value: ${column}`
    );
  }

  return value;
}

function numberValue(
  row: Record<string, string>,
  column: string
): number {
  const raw = row[column]?.trim();

  if (raw === undefined || raw === "") {
    throw new Error(
      `Missing numeric value: ${column}`
    );
  }

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(
      `Invalid numeric value in ${column}: ${raw}`
    );
  }

  return value;
}

function optionalNumber(
  row: Record<string, string>,
  column: string
): number | null {
  const raw = row[column]?.trim();

  if (raw === undefined || raw === "") {
    return null;
  }

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(
      `Invalid numeric value in ${column}: ${raw}`
    );
  }

  return value;
}

function optionalText(
  row: Record<string, string>,
  column: string
): string | null {
  const value = row[column]?.trim();
  return value || null;
}

function assertColumns(
  rows: Record<string, string>[],
  required: string[],
  fileName: string
) {
  if (rows.length === 0) {
    throw new Error(`${fileName} contains no records.`);
  }

  const available = Object.keys(rows[0]);

  const missing = required.filter(
    (column) => !available.includes(column)
  );

  if (missing.length > 0) {
    throw new Error(
      `${fileName} is missing columns: ${missing.join(", ")}`
    );
  }
}

function assertUnique(
  values: string[],
  label: string
) {
  const seen = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      throw new Error(
        `Duplicate ${label} detected: ${value}`
      );
    }

    seen.add(value);
  }
}

function numericQuality(
  quality: DataQuality,
  ...keys: string[]
): number {
  for (const key of keys) {
    const value = quality[key];

    if (
      typeof value === "number" &&
      Number.isFinite(value)
    ) {
      return value;
    }
  }

  return 0;
}

/* ============================================
   CSV FILE READER
============================================ */

async function readCSVFile(
  filePath: string
): Promise<Record<string, string>[]> {
  try {
    const content = await fs.readFile(filePath, "utf8");
    return parseCSV(content);
  } catch (error) {
    throw new Error(
      `Unable to read CSV file ${filePath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

async function readQualityFile(
  filePath: string
): Promise<DataQuality> {
  try {
    const content = await fs.readFile(filePath, "utf8");
    const parsed: unknown = JSON.parse(content);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new Error("Quality JSON must contain an object.");
    }

    const root = parsed as Record<string, unknown>;

    const nested =
      root.data_quality &&
      typeof root.data_quality === "object" &&
      !Array.isArray(root.data_quality)
        ? (root.data_quality as Record<string, unknown>)
        : root;

    return nested as DataQuality;
  } catch (error) {
    throw new Error(
      `Unable to read quality file ${filePath}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

/* ============================================
   RECORD TRANSFORMATIONS
============================================ */

function toBattingRecord(
  row: Record<string, string>
): BattingRecord {
  return {
    player_id: requiredText(row, "player_id"),
    player: requiredText(row, "player"),
    matches: numberValue(row, "matches"),
    innings: numberValue(row, "innings"),
    runs: numberValue(row, "runs"),
    balls_faced: numberValue(row, "balls_faced"),
    average: optionalNumber(row, "average"),
    strike_rate: optionalNumber(row, "strike_rate"),
    fours: numberValue(row, "fours"),
    sixes: numberValue(row, "sixes"),
    dismissals: numberValue(row, "dismissals"),
    not_outs: numberValue(row, "not_outs"),
  };
}

function toBowlingRecord(
  row: Record<string, string>
): BowlingRecord {
  return {
    player_id: requiredText(row, "player_id"),
    player: requiredText(row, "player"),
    matches: numberValue(row, "matches"),
    innings: numberValue(row, "innings"),
    legal_balls: numberValue(row, "legal_balls"),
    overs: optionalNumber(row, "overs"),
    runs_conceded: numberValue(row, "runs_conceded"),
    wickets: numberValue(row, "wickets"),
    average: optionalNumber(row, "average"),
    economy: optionalNumber(row, "economy"),
    strike_rate: optionalNumber(row, "strike_rate"),
    dismissal_types: optionalText(row, "dismissal_types") ?? undefined,
  };
}

function toInningsRecord(
  row: Record<string, string>
): InningsRecord {
  return {
    match_id: requiredText(row, "match_id"),
    season: optionalText(row, "season"),
    innings_number: numberValue(row, "innings_number"),
    team: requiredText(row, "team"),
    runs: numberValue(row, "runs"),
    wickets: numberValue(row, "wickets"),
    legal_balls: numberValue(row, "legal_balls"),
    overs: optionalNumber(row, "overs"),
    extras: numberValue(row, "extras"),
    date: optionalText(row, "date"),
    format: optionalText(row, "format") ?? undefined,
    super_over:
      row.super_over?.toLowerCase() === "true" ||
      row.super_over === "1",
  };
}

/* ============================================
   SUMMARY BUILDER
============================================ */

function buildSummary(
  batting: BattingRecord[],
  bowling: BowlingRecord[],
  innings: InningsRecord[],
  quality: DataQuality
): StatisticsSummary {
  const matchIds = new Set(
    innings.map((item) => item.match_id)
  );

  const playerIds = new Set([
    ...batting.map((item) => item.player_id),
    ...bowling.map((item) => item.player_id),
  ]);

  const totalRuns = innings.reduce(
    (total, item) => total + item.runs,
    0
  );

  const totalWickets = innings.reduce(
    (total, item) => total + item.wickets,
    0
  );

  const deliveries = numericQuality(
    quality,
    "deliveries_processed",
    "total_deliveries"
  );

  return {
    matches:
      numericQuality(
        quality,
        "successfully_processed_matches",
        "processed_matches"
      ) || matchIds.size,

    innings: innings.length,
    deliveries,
    players: playerIds.size,
    battingPlayers: batting.length,
    bowlingPlayers: bowling.length,
    totalRuns,
    totalWickets,
  };
}

/* ============================================
   FORMAT DATA LOADER
============================================ */

async function loadFormatStatistics(
  format: CricketFormat
): Promise<FormatStatistics> {
  let directory: string;

  if (format === "IPL") {
    directory = DATA_DIR;
  } else {
    directory = path.join(
      INTERNATIONAL_DIR,
      FORMAT_DIRECTORY[format],
      "male"
    );
  }

  const [
    battingRows,
    bowlingRows,
    inningsRows,
    quality,
  ] = await Promise.all([
    readCSVFile(path.join(directory, "batting.csv")),
    readCSVFile(path.join(directory, "bowling.csv")),
    readCSVFile(path.join(directory, "innings.csv")),
    readQualityFile(path.join(directory, "data_quality.json")),
  ]);

  assertColumns(
    battingRows,
    [
      "player_id",
      "player",
      "matches",
      "innings",
      "runs",
      "balls_faced",
      "average",
      "strike_rate",
      "fours",
      "sixes",
      "dismissals",
      "not_outs",
    ],
    `${format} batting.csv`
  );

  assertColumns(
    bowlingRows,
    [
      "player_id",
      "player",
      "matches",
      "innings",
      "legal_balls",
      "runs_conceded",
      "wickets",
      "average",
      "economy",
      "strike_rate",
    ],
    `${format} bowling.csv`
  );

  assertColumns(
    inningsRows,
    [
      "match_id",
      "innings_number",
      "team",
      "runs",
      "wickets",
      "legal_balls",
      "extras",
    ],
    `${format} innings.csv`
  );

  const batting = battingRows.map(toBattingRecord);
  const bowling = bowlingRows.map(toBowlingRecord);
  const innings = inningsRows.map(toInningsRecord);

  assertUnique(
    batting.map((item) => item.player_id),
    `${format} batting player ID`
  );

  assertUnique(
    bowling.map((item) => item.player_id),
    `${format} bowling player ID`
  );

  assertUnique(
    innings.map(
      (item) => `${item.match_id}:${item.innings_number}`
    ),
    `${format} innings key`
  );

  const invalidMatches = numericQuality(
    quality,
    "invalid_matches"
  );

  if (invalidMatches > 0) {
    throw new Error(
      `${format} dataset contains ${invalidMatches} invalid matches.`
    );
  }

  const summary = buildSummary(
    batting,
    bowling,
    innings,
    quality
  );

  const sourceFiles =
    numericQuality(quality, "source_files") ||
    summary.matches;

  const normalizedQuality: DataQuality = {
    ...quality,
    source_files: sourceFiles,
    processed_matches:
      numericQuality(
        quality,
        "successfully_processed_matches",
        "processed_matches"
      ) || summary.matches,
    invalid_matches: invalidMatches,
  };

  return {
    format,
    gender: "male",
    batting,
    bowling,
    innings,
    quality: normalizedQuality,
    summary,
  };
}

/* ============================================
   PUBLIC STATISTICS FUNCTIONS
============================================ */

export async function getFormatStatistics(
  format: CricketFormat
): Promise<FormatStatistics> {
  return loadFormatStatistics(format);
}

export async function getIPLStatistics(): Promise<IPLStatistics> {
  const statistics = await loadFormatStatistics("IPL");

  const seasons = Array.from(
    new Set(
      statistics.innings
        .map((item) => item.season)
        .filter((season): season is string => Boolean(season))
    )
  ).sort((a, b) => Number(b) - Number(a));

  return {
    ...statistics,
    format: "IPL",
    seasons,
  };
}

export async function getAllCricketStatistics(): Promise<AllCricketStatistics> {
  const formats: CricketFormat[] = [
    "TEST",
    "ODI",
    "T20I",
    "IPL",
  ];

  const entries = await Promise.all(
    formats.map(async (format) => {
      const statistics = await loadFormatStatistics(format);
      return [format, statistics] as const;
    })
  );

  const male = Object.fromEntries(
    entries
  ) as Record<CricketFormat, FormatStatistics>;

  return { male };
}

/* ============================================
   PLAYER LOOKUP
============================================ */

export async function findPlayerStatistics(
  playerName: string,
  format: CricketFormat
) {
  const statistics = await loadFormatStatistics(format);

  const normalized = playerName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  const batting = statistics.batting.find(
    (player) =>
      player.player.toLowerCase().replace(/\s+/g, " ") === normalized ||
      player.player_id.toLowerCase() === normalized
  );

  const bowling = statistics.bowling.find(
    (player) =>
      player.player.toLowerCase().replace(/\s+/g, " ") === normalized ||
      player.player_id.toLowerCase() === normalized
  );

  return {
    format,
    player: batting?.player ?? bowling?.player ?? null,
    batting: batting ?? null,
    bowling: bowling ?? null,
  };
}

// ============================================
// PLAYER CAREER STATISTICS COMPATIBILITY
// Men's TEST | ODI | T20I | IPL
// ============================================

export type PlayerGender = "male";

export type PlayerFormatRecord = {
  format: CricketFormat;
  batting: BattingRecord | null;
  bowling: BowlingRecord | null;
};

export type CombinedBattingRecord = {
  player_id: string;
  player: string;
  matches: number;
  innings: number;
  runs: number;
  balls_faced: number;
  average: number | null;
  strike_rate: number | null;
  fours: number;
  sixes: number;
  dismissals: number;
  not_outs: number;
};

export type CombinedBowlingRecord = {
  player_id: string;
  player: string;
  matches: number;
  innings: number;
  legal_balls: number;
  overs: number | null;
  runs_conceded: number;
  wickets: number;
  average: number | null;
  economy: number | null;
  strike_rate: number | null;
  dismissal_types?: string;
};

export type PlayerCareerStatistics = {
  playerId: string;
  playerName: string;
  identity: {
    method: "verified-id" | "exact-name";
    playerId: string;
    sourceNames: string[];
  };
  formats: Record<CricketFormat, PlayerFormatRecord>;
  combinedBatting: CombinedBattingRecord;
  combinedBowling: CombinedBowlingRecord;
  batting: CombinedBattingRecord;
  bowling: CombinedBowlingRecord;
};

export const VERIFIED_PLAYER_IDS: Record<string, string> = {
  "nitish-kumar-reddy": "aad0c365",
  "shubman-gill": "b4b99816",
  "virat-kohli": "ba607b88",
};

export function normalizePlayerName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

type PlayerNameRecord = {
  player_id: string;
  player: string;
};

export function collectNameRecords(
  statistics: AllCricketStatistics
): PlayerNameRecord[] {
  const records: PlayerNameRecord[] = [];

  for (const format of ["TEST", "ODI", "T20I", "IPL"] as const) {
    const dataset = statistics.male[format];

    records.push(
      ...dataset.batting.map((item) => ({
        player_id: item.player_id,
        player: item.player,
      })),
      ...dataset.bowling.map((item) => ({
        player_id: item.player_id,
        player: item.player,
      }))
    );
  }

  return records;
}

export function resolvePlayerByName(
  playerName: string,
  statistics: AllCricketStatistics,
  options?: { slug?: string }
): {
  playerId: string;
  method: "verified-id" | "exact-name";
  sourceNames: string[];
} | null {
  const normalized = normalizePlayerName(playerName);
  const slug = options?.slug?.toLowerCase();

  const verifiedId =
    (slug ? VERIFIED_PLAYER_IDS[slug] : undefined) ??
    VERIFIED_PLAYER_IDS[normalized];

  const records = collectNameRecords(statistics);

  if (verifiedId) {
    const matched = records.filter(
      (record) => record.player_id === verifiedId
    );

    if (matched.length > 0) {
      return {
        playerId: verifiedId,
        method: "verified-id",
        sourceNames: Array.from(
          new Set(matched.map((record) => record.player))
        ),
      };
    }
  }

  // Known spelling variation in the processed player records.
  const aliases: Record<string, string[]> = {
    nitishkumarreddy: ["nithishkumarreddy"],
  };

  const acceptedNames = [
    normalized,
    ...(aliases[normalized] ?? []),
  ];

  const matched = records.filter((record) =>
    acceptedNames.includes(normalizePlayerName(record.player))
  );

  const ids = Array.from(
    new Set(matched.map((record) => record.player_id))
  );

  if (ids.length !== 1) {
    return null;
  }

  return {
    playerId: ids[0],
    method: "exact-name",
    sourceNames: Array.from(
      new Set(matched.map((record) => record.player))
    ),
  };
}

function emptyCombinedBatting(
  playerId: string,
  playerName: string
): CombinedBattingRecord {
  return {
    player_id: playerId,
    player: playerName,
    matches: 0,
    innings: 0,
    runs: 0,
    balls_faced: 0,
    average: null,
    strike_rate: null,
    fours: 0,
    sixes: 0,
    dismissals: 0,
    not_outs: 0,
  };
}

function emptyCombinedBowling(
  playerId: string,
  playerName: string
): CombinedBowlingRecord {
  return {
    player_id: playerId,
    player: playerName,
    matches: 0,
    innings: 0,
    legal_balls: 0,
    overs: 0,
    runs_conceded: 0,
    wickets: 0,
    average: null,
    economy: null,
    strike_rate: null,
  };
}

export async function getPlayerCareerStatisticsByName(
  playerName: string,
  gender: PlayerGender = "male",
  options?: { slug?: string }
): Promise<PlayerCareerStatistics | null> {
  if (gender !== "male") {
    return null;
  }

  const allData = await getAllCricketStatistics();

  const identity = resolvePlayerByName(
    playerName,
    allData,
    options
  );

  if (!identity) {
    return null;
  }

  const formats = {} as Record<
    CricketFormat,
    PlayerFormatRecord
  >;

  const battingRecords: BattingRecord[] = [];
  const bowlingRecords: BowlingRecord[] = [];

  const formatNames: CricketFormat[] = [
    "TEST",
    "ODI",
    "T20I",
    "IPL",
  ];

  for (const format of formatNames) {
    const dataset = allData.male[format];

    const batting =
      dataset.batting.find(
        (record) => record.player_id === identity.playerId
      ) ?? null;

    const bowling =
      dataset.bowling.find(
        (record) => record.player_id === identity.playerId
      ) ?? null;

    formats[format] = {
      format,
      batting,
      bowling,
    };

    if (batting) battingRecords.push(batting);
    if (bowling) bowlingRecords.push(bowling);
  }

  if (battingRecords.length === 0 && bowlingRecords.length === 0) {
    return null;
  }

  const resolvedName =
    battingRecords[0]?.player ??
    bowlingRecords[0]?.player ??
    playerName;

  const combinedBatting = emptyCombinedBatting(
    identity.playerId,
    resolvedName
  );

  for (const record of battingRecords) {
    combinedBatting.matches += record.matches;
    combinedBatting.innings += record.innings;
    combinedBatting.runs += record.runs;
    combinedBatting.balls_faced += record.balls_faced;
    combinedBatting.fours += record.fours;
    combinedBatting.sixes += record.sixes;
    combinedBatting.dismissals += record.dismissals;
    combinedBatting.not_outs += record.not_outs;
  }

  combinedBatting.average =
    combinedBatting.dismissals > 0
      ? combinedBatting.runs / combinedBatting.dismissals
      : null;

  combinedBatting.strike_rate =
    combinedBatting.balls_faced > 0
      ? (combinedBatting.runs / combinedBatting.balls_faced) * 100
      : null;

  const combinedBowling = emptyCombinedBowling(
    identity.playerId,
    resolvedName
  );

  for (const record of bowlingRecords) {
    combinedBowling.matches += record.matches;
    combinedBowling.innings += record.innings;
    combinedBowling.legal_balls += record.legal_balls;
    combinedBowling.runs_conceded += record.runs_conceded;
    combinedBowling.wickets += record.wickets;
  }

  combinedBowling.overs =
    combinedBowling.legal_balls / 6;

  combinedBowling.average =
    combinedBowling.wickets > 0
      ? combinedBowling.runs_conceded / combinedBowling.wickets
      : null;

  combinedBowling.economy =
    combinedBowling.legal_balls > 0
      ? (combinedBowling.runs_conceded * 6) /
        combinedBowling.legal_balls
      : null;

  combinedBowling.strike_rate =
    combinedBowling.wickets > 0
      ? combinedBowling.legal_balls / combinedBowling.wickets
      : null;

  return {
    playerId: identity.playerId,
    playerName: resolvedName,
    identity: {
      method: identity.method,
      playerId: identity.playerId,
      sourceNames: identity.sourceNames,
    },
    formats,
    combinedBatting,
    combinedBowling,
    batting: combinedBatting,
    bowling: combinedBowling,
  };
}


// Growth page compatibility type
export type ResolvedPlayerCareer = PlayerCareerStatistics;

