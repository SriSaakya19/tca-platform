import { readFile } from "node:fs/promises";
import path from "node:path";

export type CricketFormat = "ipl" | "test" | "odi" | "t20i";

export type BattleBattingRecord = {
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

export type BattleBowlingRecord = {
  player_id: string;
  player: string;
  matches: number;
  innings: number;
  legal_balls: number;
  overs: number;
  runs_conceded: number;
  wickets: number;
  average: number | null;
  economy: number | null;
  strike_rate: number | null;
};

type FormatData = {
  source: string;
  summary: {
    matches: number;
    deliveries: number;
    battingPlayers: number;
    bowlingPlayers: number;
  };
  batting: BattleBattingRecord[];
  bowling: BattleBowlingRecord[];
};

export type BattleStatistics = {
  formats: Record<CricketFormat, FormatData>;
};

const ROOT = path.join(
  process.cwd(),
  "data",
  "raw",
  "processed"
);

function parseCSV(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  const text = content.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (quoted && next === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
      continue;
    }

    if (char === "," && !quoted) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;

      row.push(field);
      field = "";

      if (row.some((value) => value.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      continue;
    }

    field += char;
  }

  if (quoted) {
    throw new Error("CSV contains an unclosed quoted field.");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
  }

  if (rows.length < 2) {
    throw new Error("CSV is empty or contains no data rows.");
  }

  return rows;
}

async function readRecords(
  filename: string
): Promise<Record<string, string>[]> {
  const content = await readFile(filename, "utf-8");
  const rows = parseCSV(content);
  const headers = rows[0].map((header) => header.trim());

  if (new Set(headers).size !== headers.length) {
    throw new Error(`Duplicate CSV columns in ${filename}`);
  }

  return rows.slice(1).map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(
        `${filename}: row ${index + 2} has ${values.length} fields; expected ${headers.length}.`
      );
    }

    return Object.fromEntries(
      headers.map((header, column) => [
        header,
        values[column].trim(),
      ])
    );
  });
}

function requireColumns(
  rows: Record<string, string>[],
  required: string[],
  filename: string
) {
  if (rows.length === 0) {
    throw new Error(`${filename} has no records.`);
  }

  const available = Object.keys(rows[0]);
  const missing = required.filter(
    (column) => !available.includes(column)
  );

  if (missing.length) {
    throw new Error(
      `${filename} is missing columns: ${missing.join(", ")}`
    );
  }
}

function numberValue(
  row: Record<string, string>,
  field: string,
  filename: string
): number {
  const value = row[field];

  if (value === undefined || value.trim() === "") {
    throw new Error(`Missing numeric value: ${filename} → ${field}`);
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value: ${filename} → ${field}`);
  }

  return parsed;
}

function nullableNumber(
  row: Record<string, string>,
  field: string,
  filename: string
): number | null {
  const value = row[field];

  if (value === undefined || value.trim() === "") {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value: ${filename} → ${field}`);
  }

  return parsed;
}

function textValue(
  row: Record<string, string>,
  field: string,
  filename: string
): string {
  const value = row[field]?.trim();

  if (!value) {
    throw new Error(`Missing text value: ${filename} → ${field}`);
  }

  return value;
}

function toBatting(
  row: Record<string, string>,
  filename: string
): BattleBattingRecord {
  return {
    player_id: textValue(row, "player_id", filename),
    player: textValue(row, "player", filename),
    matches: numberValue(row, "matches", filename),
    innings: numberValue(row, "innings", filename),
    runs: numberValue(row, "runs", filename),
    balls_faced: numberValue(row, "balls_faced", filename),
    average: nullableNumber(row, "average", filename),
    strike_rate: nullableNumber(row, "strike_rate", filename),
    fours: numberValue(row, "fours", filename),
    sixes: numberValue(row, "sixes", filename),
    dismissals: numberValue(row, "dismissals", filename),
    not_outs: numberValue(row, "not_outs", filename),
  };
}

function toBowling(
  row: Record<string, string>,
  filename: string
): BattleBowlingRecord {
  return {
    player_id: textValue(row, "player_id", filename),
    player: textValue(row, "player", filename),
    matches: numberValue(row, "matches", filename),
    innings: numberValue(row, "innings", filename),
    legal_balls: numberValue(row, "legal_balls", filename),
    overs: numberValue(row, "overs", filename),
    runs_conceded: numberValue(row, "runs_conceded", filename),
    wickets: numberValue(row, "wickets", filename),
    average: nullableNumber(row, "average", filename),
    economy: nullableNumber(row, "economy", filename),
    strike_rate: nullableNumber(row, "strike_rate", filename),
  };
}

const REQUIRED_BATTING = [
  "player_id", "player", "matches", "innings", "runs",
  "balls_faced", "average", "strike_rate", "fours",
  "sixes", "dismissals", "not_outs",
];

const REQUIRED_BOWLING = [
  "player_id", "player", "matches", "innings", "legal_balls",
  "overs", "runs_conceded", "wickets", "average",
  "economy", "strike_rate",
];

async function loadFormat(
  format: CricketFormat
): Promise<FormatData> {
  const folder =
    format === "ipl"
      ? ROOT
      : path.join(ROOT, "international", format, "male");

  const battingFile = path.join(folder, "batting.csv");
  const bowlingFile = path.join(folder, "bowling.csv");
  const qualityFile = path.join(folder, "data_quality.json");

  const [battingRows, bowlingRows, qualityText] =
    await Promise.all([
      readRecords(battingFile),
      readRecords(bowlingFile),
      readFile(qualityFile, "utf-8"),
    ]);

  requireColumns(battingRows, REQUIRED_BATTING, battingFile);
  requireColumns(bowlingRows, REQUIRED_BOWLING, bowlingFile);

  const batting = battingRows.map((row) =>
    toBatting(row, battingFile)
  );

  const bowling = bowlingRows.map((row) =>
    toBowling(row, bowlingFile)
  );

  const battingIds = new Set<string>();

  for (const record of batting) {
    if (battingIds.has(record.player_id)) {
      throw new Error(
        `${format.toUpperCase()} batting contains duplicate player ID: ${record.player_id}`
      );
    }
    battingIds.add(record.player_id);
  }

  const bowlingIds = new Set<string>();

  for (const record of bowling) {
    if (bowlingIds.has(record.player_id)) {
      throw new Error(
        `${format.toUpperCase()} bowling contains duplicate player ID: ${record.player_id}`
      );
    }
    bowlingIds.add(record.player_id);
  }

  const quality = JSON.parse(qualityText) as Record<string, unknown>;

  const matches =
    format === "ipl"
      ? Number(quality.successfully_processed_matches)
      : Number(quality.processed_matches);

  const deliveries =
    format === "ipl"
      ? Number(quality.deliveries_processed)
      : Number(
          (quality.metrics as Record<string, unknown>)
            ?.included_deliveries
        );

  if (!Number.isFinite(matches) || !Number.isFinite(deliveries)) {
    throw new Error(
      `Invalid quality summary for ${format.toUpperCase()}`
    );
  }

  return {
    source:
      format === "ipl"
        ? "Cricsheet IPL JSON"
        : `Cricsheet International ${format.toUpperCase()} · Male`,
    summary: {
      matches,
      deliveries,
      battingPlayers: batting.length,
      bowlingPlayers: bowling.length,
    },
    batting,
    bowling,
  };
}

export async function getBattleStatistics(): Promise<BattleStatistics> {
  const [ipl, test, odi, t20i] = await Promise.all([
    loadFormat("ipl"),
    loadFormat("test"),
    loadFormat("odi"),
    loadFormat("t20i"),
  ]);

  return {
    formats: {
      ipl,
      test,
      odi,
      t20i,
    },
  };
}