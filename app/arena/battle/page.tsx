
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import InsightStudio from "@/components/intelligence/InsightStudio";

/* =======================================================
   TCA PLAYER BATTLE
   Evidence-first, format-specific comparison intelligence
======================================================= */

const players = [
  "Shubman Gill", "Virat Kohli", "Rohit Sharma", "KL Rahul",
  "Shreyas Iyer", "Yashasvi Jaiswal", "Ruturaj Gaikwad",
  "Sai Sudharsan", "Devdutt Padikkal", "Tilak Varma",
  "Abhishek Sharma", "Suryakumar Yadav", "Ishan Kishan",
  "Rishabh Pant", "Dhruv Jurel", "Sanju Samson",
  "Hardik Pandya", "Nitish Kumar Reddy", "Ravindra Jadeja",
  "Axar Patel", "Washington Sundar", "Shivam Dube",
  "Jasprit Bumrah", "Mohammed Siraj", "Mohammed Shami",
  "Bhuvneshwar Kumar", "Arshdeep Singh", "Prasidh Krishna",
  "Akash Deep", "Anshul Kamboj", "Gurnoor Brar",
  "Mayank Yadav", "Kuldeep Yadav", "Ravi Bishnoi",
  "Varun Chakaravarthy", "Yuzvendra Chahal",
  "Vaibhav Sooryavanshi", "Rinku Singh", "Rajat Patidar",
  "Sarfaraz Khan", "Riyan Parag", "Harshit Rana",
  "MS Dhoni", "Sachin Tendulkar", "Yuvraj Singh",
  "Rahul Dravid", "Sourav Ganguly", "Virender Sehwag",
  "Shikhar Dhawan", "Suresh Raina", "Sunil Gavaskar",
  "VVS Laxman", "Cheteshwar Pujara", "Ajinkya Rahane",
  "Gautam Gambhir", "Kapil Dev", "Ravichandran Ashwin",
  "Anil Kumble", "Zaheer Khan", "Harbhajan Singh",
];

type Format = "all" | "ipl" | "test" | "odi" | "t20i";
type SpecificFormat = Exclude<Format, "all">;

type BattingRecord = {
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

type BowlingRecord = {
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
  batting: BattingRecord[];
  bowling: BowlingRecord[];
};

type ApiResponse = {
  success: boolean;
  formats: Record<SpecificFormat, FormatData>;
};

type PlayerData = {
  id?: string;
  batting?: BattingRecord;
  bowling?: BowlingRecord;
};

type Metric = {
  label: string;
  a: number | null | undefined;
  b: number | null | undefined;
  digits?: number;
};

const formats: SpecificFormat[] = ["ipl", "test", "odi", "t20i"];

const formatOptions: { value: Format; label: string }[] = [
  { value: "all", label: "ALL FORMATS" },
  { value: "ipl", label: "IPL" },
  { value: "test", label: "TEST" },
  { value: "odi", label: "ODI" },
  { value: "t20i", label: "T20I" },
];

const formatLabels: Record<SpecificFormat, string> = {
  ipl: "IPL",
  test: "TEST",
  odi: "ODI",
  t20i: "T20I",
};

const aliases: Record<string, string[]> = {
  "Virat Kohli": ["V Kohli", "Virat Kohli"],
  "Rohit Sharma": ["RG Sharma", "Rohit Sharma"],
  "Shubman Gill": ["Shubman Gill"],
  "MS Dhoni": ["MS Dhoni"],
  "Yashasvi Jaiswal": ["YBK Jaiswal", "Yashasvi Jaiswal"],
  "Suryakumar Yadav": ["SA Yadav", "Suryakumar Yadav"],
  "Ravindra Jadeja": ["RA Jadeja", "Ravindra Jadeja"],
  "Jasprit Bumrah": ["JJ Bumrah", "Jasprit Bumrah"],
  "Hardik Pandya": ["HH Pandya", "Hardik Pandya"],
  "KL Rahul": ["KL Rahul"],
  "Rishabh Pant": ["RR Pant", "Rishabh Pant"],
  "Sanju Samson": ["SV Samson", "Sanju Samson"],
  "Ishan Kishan": ["Ishan Kishan"],
  "Rinku Singh": ["Rinku Singh"],
  "Shreyas Iyer": ["SS Iyer", "Shreyas Iyer"],
  "Nitish Kumar Reddy": ["Nithish Kumar Reddy", "Nitish Kumar Reddy"],
};

/*
 * Format-specific verified registry identity.
 * T20I RG Sharma = 740742ef.
 * This prevents an unrelated similar-name record from
 * being merged into Rohit Sharma's T20I statistics.
 */
const preferredPlayerIds: Partial<
  Record<SpecificFormat, Record<string, string>>
> = {
  t20i: {
    "Rohit Sharma": "740742ef",
  },
};

/* =======================================================
   GENERAL HELPERS
======================================================= */

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function valid(value: number | null | undefined): value is number {
  return (
    value !== null &&
    value !== undefined &&
    Number.isFinite(value)
  );
}

function number(value: number | null | undefined, digits = 2): string {
  if (!valid(value)) return "—";

  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
  });
}

function getPlayerData(
  data: FormatData,
  selectedPlayer: string,
  format: SpecificFormat
): PlayerData {
  const allRecords = [...data.batting, ...data.bowling];
  const preferredId = preferredPlayerIds[format]?.[selectedPlayer];

  if (preferredId) {
    const exists = allRecords.some(
      (record) => record.player_id === preferredId
    );

    if (exists) {
      return {
        id: preferredId,
        batting: data.batting.find(
          (record) => record.player_id === preferredId
        ),
        bowling: data.bowling.find(
          (record) => record.player_id === preferredId
        ),
      };
    }
  }

  const names = (aliases[selectedPlayer] ?? [selectedPlayer]).map(normalize);

  const matchingIds = new Set(
    allRecords
      .filter((record) => names.includes(normalize(record.player)))
      .map((record) => record.player_id)
  );

  // Never guess if more than one registry ID matches.
  if (matchingIds.size !== 1) return {};

  const id = [...matchingIds][0];

  return {
    id,
    batting: data.batting.find((record) => record.player_id === id),
    bowling: data.bowling.find((record) => record.player_id === id),
  };
}

function slugify(name: string) {
  return name.toLowerCase().replace(/\./g, "").replace(/\s+/g, "-");
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

function getRunsPerMatch(record?: BattingRecord) {
  if (!record || !record.matches || record.matches <= 0) return null;
  return record.runs / record.matches;
}

function sampleDescription(
  a?: BattingRecord,
  b?: BattingRecord
) {
  if (!a || !b) {
    return "A complete batting sample comparison is unavailable because one or both batting records are missing.";
  }

  const difference = Math.abs(a.matches - b.matches);

  if (difference === 0) {
    return `Both players have ${number(a.matches, 0)} recorded batting matches in this dataset.`;
  }

  const larger = a.matches > b.matches ? "Player 01" : "Player 02";
  const smaller = a.matches > b.matches ? "Player 02" : "Player 01";

  return `${larger} has ${number(difference, 0)} more recorded batting matches than ${smaller}. Cumulative totals should be read alongside this difference in opportunity.`;
}

function describeRunsPerMatch(
  a?: BattingRecord,
  b?: BattingRecord
) {
  const valueA = getRunsPerMatch(a);
  const valueB = getRunsPerMatch(b);

  if (!valid(valueA) || !valid(valueB)) {
    return "Runs per batting match cannot be compared because one or both records are unavailable.";
  }

  if (Math.abs(valueA - valueB) < 0.000001) {
    return `Both players have the same recorded runs per batting match: ${number(valueA)}. This is descriptive context, not a measure of overall ability.`;
  }

  const higher = valueA > valueB ? "Player 01" : "Player 02";

  return `${higher} has the higher recorded runs-per-match figure (${number(Math.max(valueA, valueB))} vs ${number(Math.min(valueA, valueB))}). This does not adjust for batting position, innings faced or role.`;
}

function metricInterpretation(
  label: string,
  a: number | null | undefined,
  b: number | null | undefined,
  playerA: string,
  playerB: string,
  digits: number
) {
  if (!valid(a) && !valid(b)) {
    return "No comparable verified values are available for either player.";
  }

  if (valid(a) && !valid(b)) {
    return `${playerA}: ${number(a, digits)}. ${playerB}: no verified ${label.toLowerCase()} value is available in this dataset.`;
  }

  if (!valid(a) && valid(b)) {
    return `${playerB}: ${number(b, digits)}. ${playerA}: no verified ${label.toLowerCase()} value is available in this dataset.`;
  }

  if (!valid(a) || !valid(b)) return "Comparison unavailable.";

  const delta = Math.abs(a - b);

  if (delta < 0.000001) {
    return `Both players have the same recorded ${label.toLowerCase()}: ${number(a, digits)}.`;
  }

  const higher = a > b ? playerA : playerB;
  const lower = a > b ? playerB : playerA;
  const highValue = Math.max(a, b);
  const lowValue = Math.min(a, b);

  if (label === "Bowling economy") {
    return `${higher} has the higher recorded economy (${number(highValue, digits)} vs ${number(lowValue, digits)}). Economy measures runs conceded per over; role, overs, phase and conditions are needed for interpretation.`;
  }

  if (label === "Bowling average") {
    return `${higher} has the higher recorded bowling average (${number(highValue, digits)} vs ${number(lowValue, digits)}). It measures runs conceded per wicket and should be read alongside wickets and workload.`;
  }

  if (label === "Bowling strike rate") {
    return `${higher} has the higher recorded bowling strike rate (${number(highValue, digits)} vs ${number(lowValue, digits)}). It describes balls per wicket, so a lower figure can indicate more frequent wicket-taking in the available sample.`;
  }

  if (label === "Batting strike rate") {
    return `${higher} has the higher recorded batting strike rate (${number(highValue, digits)} vs ${number(lowValue, digits)}). It describes scoring speed; role, balls faced and match situation matter.`;
  }

  if (label === "Batting average") {
    return `${higher} has the higher recorded batting average (${number(highValue, digits)} vs ${number(lowValue, digits)}). Dismissals, innings and playing conditions remain important context.`;
  }

  if (label === "Wickets") {
    return `${higher} has more recorded wickets (${number(highValue, 0)} vs ${number(lowValue, 0)}). This cumulative total should be considered alongside bowling matches, innings and workload.`;
  }

  if (label === "Runs") {
    return `${higher} has more recorded runs (${number(highValue, 0)} vs ${number(lowValue, 0)}). This is a cumulative difference, not an efficiency comparison. ${lower} has the lower recorded total in this dataset.`;
  }

  return `${higher} has the higher recorded ${label.toLowerCase()} (${number(highValue, digits)} vs ${number(lowValue, digits)}). This is a statistical difference, not an overall player ranking.`;
}

/* =======================================================
   PLAYER CARD
======================================================= */

function PlayerCard({
  player,
  playerNumber,
  options,
  onChange,
}: {
  player: string;
  playerNumber: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <section
      className={`relative rounded-2xl border border-[#C9A86A]/25 bg-[#10233B] shadow-2xl shadow-black/30 ${
        dropdownOpen ? "z-50" : "z-10"
      }`}
    >
      <div className="group relative h-[280px] w-full overflow-hidden rounded-t-2xl sm:h-[340px] lg:h-[360px]">
        {!imageFailed ? (
          <img
            src={`/images/${slugify(player)}.jpg`}
            alt={`${player} cricket portrait`}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#27496B] via-[#10233B] to-[#071426]">
            <span className="text-7xl font-semibold text-[#D2B48C]/70">
              {initials(player)}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/15 to-black/10" />

        <div className="absolute left-4 top-4 rounded-full border border-[#D2B48C]/50 bg-[#071426]/80 px-4 py-2 text-[10px] tracking-[0.25em] text-[#E8D5B5] sm:left-5 sm:top-5">
          PLAYER {playerNumber}
        </div>

        <div className="absolute right-4 top-5 text-[10px] tracking-widest text-[#E8D5B5] sm:right-5">
          TCA / {playerNumber}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
          <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#D2B48C]">
            Selected contender
          </p>
          <h2 className="break-words text-2xl font-semibold leading-tight text-white sm:text-4xl">
            {player}
          </h2>
          <p className="mt-2 text-[10px] tracking-[0.2em] text-[#E8D5B5]">
            THE PLAYER BATTLE
          </p>
        </div>
      </div>

      <div className="relative p-5 sm:p-6">
        <label className="mb-3 block text-[10px] uppercase tracking-[0.25em] text-[#D2B48C]">
          Choose your player
        </label>

        <button
          type="button"
          aria-expanded={dropdownOpen}
          onClick={() => setDropdownOpen((current) => !current)}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#C9A86A]/30 bg-[#071426] px-4 py-4 text-left text-sm text-[#F4E7D6] outline-none transition hover:border-[#D2B48C] focus:border-[#D2B48C]"
        >
          <span className="min-w-0 truncate">{player}</span>
          <span className="shrink-0 text-[#D2B48C]">
            {dropdownOpen ? "▲" : "▼"}
          </span>
        </button>

        {dropdownOpen && (
          <div className="absolute left-5 right-5 top-full z-[100] mt-2 max-h-[250px] overflow-y-auto rounded-xl border border-[#C9A86A]/40 bg-[#0B1B30] p-2 shadow-2xl shadow-black/60 sm:left-6 sm:right-6">
            {options.map((name) => (
              <button
                type="button"
                key={name}
                onClick={() => {
                  onChange(name);
                  setDropdownOpen(false);
                }}
                className={`block w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                  name === player
                    ? "bg-[#D2B48C]/15 font-semibold text-[#E8D5B5]"
                    : "text-[#C4D0DC] hover:bg-[#193451] hover:text-white"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =======================================================
   STAT ROW
======================================================= */

function StatRow({
  label,
  valueA,
  valueB,
  rawA,
  rawB,
  digits = 2,
}: {
  label: string;
  valueA: string;
  valueB: string;
  rawA?: number | null;
  rawB?: number | null;
  digits?: number;
}) {
  const bothAvailable = valid(rawA) && valid(rawB);
  const delta = bothAvailable ? rawA - rawB : null;

  return (
    <div className="border-b border-white/10 py-3">
      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2">
        <span className="min-w-0 break-words text-left text-xs font-medium text-[#91A6BC] sm:text-sm">
          {label}
        </span>
        <span className="min-w-0 break-words text-center text-sm font-semibold tabular-nums text-[#E8D5B5]">
          {valueA}
        </span>
        <span className="min-w-0 break-words text-right text-sm font-semibold tabular-nums text-[#E8D5B5]">
          {valueB}
        </span>
      </div>

      {bothAvailable && delta !== null && (
        <p className="mt-2 text-center text-[10px] text-[#8299B1]">
          Difference: {number(Math.abs(delta), digits)}
          {Math.abs(delta) < 0.000001
            ? " · Equal"
            : delta > 0
              ? " · Player 01 higher"
              : " · Player 02 higher"}
        </p>
      )}
    </div>
  );
}

/* =======================================================
   METRIC GROUP
======================================================= */

function MetricGroup({
  title,
  rows,
  dataA,
  dataB,
  kind,
}: {
  title: string;
  rows: Metric[];
  dataA: PlayerData;
  dataB: PlayerData;
  kind: "batting" | "bowling";
}) {
  const recordA = dataA[kind];
  const recordB = dataB[kind];

  return (
    <div className="min-w-0">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
        {title}
      </p>

      {!recordA && !recordB ? (
        <p className="rounded-lg bg-[#071426] p-4 text-sm text-[#91A6BC]">
          No verified record for either player in this format.
        </p>
      ) : (
        rows.map((row) => (
          <StatRow
            key={row.label}
            label={row.label}
            valueA={number(row.a, row.digits ?? 2)}
            valueB={number(row.b, row.digits ?? 2)}
            rawA={row.a}
            rawB={row.b}
            digits={row.digits ?? 2}
          />
        ))
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 text-[10px] leading-5 text-[#91A6BC] sm:text-[11px]">
        <p className="min-w-0 break-words">
          {recordA
            ? `Source name: ${recordA.player}`
            : dataA.id
              ? `No ${kind} record for matched ID.`
              : "Player identity not matched."}
        </p>
        <p className="min-w-0 break-words">
          {recordB
            ? `Source name: ${recordB.player}`
            : dataB.id
              ? `No ${kind} record for matched ID.`
              : "Player identity not matched."}
        </p>
      </div>
    </div>
  );
}

/* =======================================================
   PLAYER STATISTICS
======================================================= */

function PlayerStatistics({
  playerA,
  playerB,
  dataA,
  dataB,
  formatLabel,
}: {
  playerA: string;
  playerB: string;
  dataA: PlayerData;
  dataB: PlayerData;
  formatLabel: string;
}) {
  const battingA = dataA.batting;
  const battingB = dataB.batting;
  const bowlingA = dataA.bowling;
  const bowlingB = dataB.bowling;

  const battingRows: Metric[] = [
    { label: "Matches", a: battingA?.matches, b: battingB?.matches, digits: 0 },
    { label: "Batting innings", a: battingA?.innings, b: battingB?.innings, digits: 0 },
    { label: "Runs", a: battingA?.runs, b: battingB?.runs, digits: 0 },
    { label: "Balls faced", a: battingA?.balls_faced, b: battingB?.balls_faced, digits: 0 },
    { label: "Dismissals", a: battingA?.dismissals, b: battingB?.dismissals, digits: 0 },
    { label: "Not outs", a: battingA?.not_outs, b: battingB?.not_outs, digits: 0 },
    { label: "Batting average", a: battingA?.average, b: battingB?.average },
    { label: "Batting strike rate", a: battingA?.strike_rate, b: battingB?.strike_rate },
    { label: "Fours", a: battingA?.fours, b: battingB?.fours, digits: 0 },
    { label: "Sixes", a: battingA?.sixes, b: battingB?.sixes, digits: 0 },
  ];

  const bowlingRows: Metric[] = [
    { label: "Matches", a: bowlingA?.matches, b: bowlingB?.matches, digits: 0 },
    { label: "Bowling innings", a: bowlingA?.innings, b: bowlingB?.innings, digits: 0 },
    { label: "Legal balls", a: bowlingA?.legal_balls, b: bowlingB?.legal_balls, digits: 0 },
    { label: "Overs", a: bowlingA?.overs, b: bowlingB?.overs, digits: 1 },
    { label: "Runs conceded", a: bowlingA?.runs_conceded, b: bowlingB?.runs_conceded, digits: 0 },
    { label: "Wickets", a: bowlingA?.wickets, b: bowlingB?.wickets, digits: 0 },
    { label: "Bowling average", a: bowlingA?.average, b: bowlingB?.average },
    { label: "Economy", a: bowlingA?.economy, b: bowlingB?.economy },
    { label: "Bowling strike rate", a: bowlingA?.strike_rate, b: bowlingB?.strike_rate },
  ];

  const insights = [
    {
      title: "Batting opportunity",
      detail: sampleDescription(battingA, battingB),
    },
    {
      title: "Scoring volume",
      detail: metricInterpretation("Runs", battingA?.runs, battingB?.runs, playerA, playerB, 0),
    },
    {
      title: "Runs per batting match",
      detail: describeRunsPerMatch(battingA, battingB),
    },
    {
      title: "Dismissal context",
      detail: `Dismissals: ${number(battingA?.dismissals, 0)} for ${playerA} and ${number(battingB?.dismissals, 0)} for ${playerB}. Batting average should be interpreted alongside dismissals, innings and not-outs.`,
    },
    {
      title: "Batting average",
      detail: metricInterpretation("Batting average", battingA?.average, battingB?.average, playerA, playerB, 2),
    },
    {
      title: "Scoring rate",
      detail: metricInterpretation("Batting strike rate", battingA?.strike_rate, battingB?.strike_rate, playerA, playerB, 2),
    },
    {
      title: "Bowling workload",
      detail: `Legal balls: ${number(bowlingA?.legal_balls, 0)} for ${playerA} and ${number(bowlingB?.legal_balls, 0)} for ${playerB}. Overs and workload should be considered before interpreting bowling rates.`,
    },
    {
      title: "Wickets recorded",
      detail: metricInterpretation("Wickets", bowlingA?.wickets, bowlingB?.wickets, playerA, playerB, 0),
    },
    {
      title: "Bowling economy",
      detail: metricInterpretation("Bowling economy", bowlingA?.economy, bowlingB?.economy, playerA, playerB, 2),
    },
  ];

  return (
    <section className="mt-10 overflow-visible rounded-2xl border border-[#C9A86A]/25 bg-[#0D1D32]/95">
      <div className="border-b border-[#C9A86A]/20 px-5 py-7 sm:px-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D2B48C]">
          TCA Intelligence · {formatLabel}
        </p>
        <h2 className="mt-3 text-2xl font-semibold">
          The comparison room.
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#91A6BC]">
          Career figures are presented with their available batting and bowling workload. Records are matched by registry ID; missing values are not treated as zero.
        </p>
      </div>

      <div className="border-b border-[#C9A86A]/20 bg-[#10233B] px-4 py-4 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-[#91A6BC] sm:text-[10px]">
            Metric
          </p>
          <div className="min-w-0 text-center">
            <p className="break-words text-xs font-semibold text-[#E8D5B5] sm:text-sm">
              {playerA}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-widest text-[#91A6BC]">
              Player 01
            </p>
          </div>
          <div className="min-w-0 text-right">
            <p className="break-words text-xs font-semibold text-[#E8D5B5] sm:text-sm">
              {playerB}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-widest text-[#91A6BC]">
              Player 02
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-4 sm:p-8">
        <MetricGroup
          title="Batting comparison · opportunity and output"
          rows={battingRows}
          dataA={dataA}
          dataB={dataB}
          kind="batting"
        />

        <div className="border-t border-[#C9A86A]/20 pt-7">
          <MetricGroup
            title="Bowling comparison · workload and output"
            rows={bowlingRows}
            dataA={dataA}
            dataB={dataB}
            kind="bowling"
          />
        </div>
      </div>

      {/* =================================================
          TCA MULTILINGUAL INSIGHT STUDIO
          English · Telugu · Hindi
          Fan Friendly · Analyst
      ================================================= */}

      <div className="border-t border-[#C9A86A]/20 px-4 pb-8 pt-7 sm:px-8">
        <InsightStudio
          playerA={playerA}
          playerB={playerB}
          strikeRateA={battingA?.strike_rate}
          strikeRateB={battingB?.strike_rate}
        />
      </div>

      <div className="border-t border-[#C9A86A]/20 bg-[#10233B]/70 p-5 sm:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
          TCA comparison intelligence
        </p>
        <p className="mt-2 text-sm leading-6 text-[#91A6BC]">
          Recorded differences are interpreted alongside sample size and metric context. A higher value is not automatically better in every metric.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {insights.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#C9A86A]/15 bg-[#071426] p-4"
            >
              <p className="text-[10px] uppercase tracking-wider text-[#91A6BC]">
                {item.title}
              </p>
              <p className="mt-2 break-words text-sm leading-6 font-medium text-[#E8D5B5]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =======================================================
   ALL FORMATS COMPARISON
======================================================= */

function AllFormatsComparison({
  playerA,
  playerB,
  data,
}: {
  playerA: string;
  playerB: string;
  data: ApiResponse;
}) {
  return (
    <section className="mt-10">
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D2B48C]">
          TCA career comparison
        </p>
        <h2 className="mt-2 text-2xl font-semibold">
          All formats. One comparison.
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#91A6BC]">
          Each format is shown separately. Test, ODI, T20I and IPL figures are never added together.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {formats.map((format) => {
          const formatData = data.formats[format];
          const recordA = getPlayerData(formatData, playerA, format);
          const recordB = getPlayerData(formatData, playerB, format);

          const metrics: Metric[] = [
            { label: "Batting matches", a: recordA.batting?.matches, b: recordB.batting?.matches, digits: 0 },
            { label: "Batting innings", a: recordA.batting?.innings, b: recordB.batting?.innings, digits: 0 },
            { label: "Runs", a: recordA.batting?.runs, b: recordB.batting?.runs, digits: 0 },
            { label: "Balls faced", a: recordA.batting?.balls_faced, b: recordB.batting?.balls_faced, digits: 0 },
            { label: "Dismissals", a: recordA.batting?.dismissals, b: recordB.batting?.dismissals, digits: 0 },
            { label: "Batting average", a: recordA.batting?.average, b: recordB.batting?.average },
            { label: "Batting strike rate", a: recordA.batting?.strike_rate, b: recordB.batting?.strike_rate },
            { label: "Bowling innings", a: recordA.bowling?.innings, b: recordB.bowling?.innings, digits: 0 },
            { label: "Overs", a: recordA.bowling?.overs, b: recordB.bowling?.overs, digits: 1 },
            { label: "Runs conceded", a: recordA.bowling?.runs_conceded, b: recordB.bowling?.runs_conceded, digits: 0 },
            { label: "Wickets", a: recordA.bowling?.wickets, b: recordB.bowling?.wickets, digits: 0 },
            { label: "Bowling economy", a: recordA.bowling?.economy, b: recordB.bowling?.economy },
          ];

          return (
            <div
              key={format}
              className="min-w-0 rounded-xl border border-[#C9A86A]/20 bg-[#10233B] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#C9A86A]/15 pb-4">
                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#D2B48C]">
                  {formatLabels[format]}
                </p>
                <p className="text-right text-[10px] text-[#91A6BC]">
                  {number(formatData.summary.matches, 0)} matches covered in dataset
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <p className="break-words text-xs font-semibold text-[#E8D5B5]">
                    {playerA}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-wider text-[#91A6BC]">
                    Player 01
                  </p>
                </div>
                <div className="min-w-0 text-right">
                  <p className="break-words text-xs font-semibold text-[#E8D5B5]">
                    {playerB}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-wider text-[#91A6BC]">
                    Player 02
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="mb-1 text-[10px] text-[#91A6BC]">
                      {metric.label}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <p className="text-sm font-semibold tabular-nums text-[#E8D5B5]">
                        {number(metric.a, metric.digits ?? 2)}
                      </p>
                      <p className="text-right text-sm font-semibold tabular-nums text-[#E8D5B5]">
                        {number(metric.b, metric.digits ?? 2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {!recordA.id && !recordB.id && (
                <p className="mt-4 rounded-lg bg-[#071426] p-3 text-xs leading-5 text-[#91A6BC]">
                  Neither player has a verified registry match in this format.
                </p>
              )}

              <div className="mt-5 border-t border-[#C9A86A]/15 pt-4">
                <p className="text-[10px] text-[#91A6BC]">
                  {playerA}: {recordA.id ? "Identity matched" : "Identity not matched"}
                </p>
                <p className="mt-1 text-[10px] text-[#91A6BC]">
                  {playerB}: {recordB.id ? "Identity matched" : "Identity not matched"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* =======================================================
   TCA VERDICT
======================================================= */

function TcaVerdict({
  playerA,
  playerB,
  format,
  dataA,
  dataB,
}: {
  playerA: string;
  playerB: string;
  format: Format;
  dataA?: PlayerData;
  dataB?: PlayerData;
}) {
  if (format === "all") {
    return (
      <section className="mt-10 rounded-2xl border border-[#C9A86A]/25 bg-gradient-to-r from-[#142B47] to-[#0D1D32] p-6 sm:p-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D2B48C]">
          The TCA verdict
        </p>
        <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
          Numbers before narratives.
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#A9B9CA]">
          This view compares {playerA} and {playerB} format by format. Each format has its own playing conditions and statistical context. Figures are not combined into one career total. Batting opportunities and bowling workload are shown separately so that cumulative totals are not mistaken for efficiency.
        </p>
        <span className="mt-6 inline-flex max-w-full flex-wrap border border-[#D2B48C]/40 px-4 py-3 text-[10px] uppercase leading-5 tracking-[0.2em] text-[#D2B48C]">
          Evidence first · Context matters · TCA
        </span>
      </section>
    );
  }

  const battingA = dataA?.batting;
  const battingB = dataB?.batting;
  const bowlingA = dataA?.bowling;
  const bowlingB = dataB?.bowling;

  const metrics = [
    {
      label: "Runs",
      a: battingA?.runs,
      b: battingB?.runs,
      digits: 0,
      context: "Total runs are cumulative. Match sample, innings played and batting opportunities matter when interpreting scoring volume.",
    },
    {
      label: "Batting average",
      a: battingA?.average,
      b: battingB?.average,
      digits: 2,
      context: "Batting average reflects runs per dismissal in the available record. Read it alongside innings, dismissals and not-outs.",
    },
    {
      label: "Batting strike rate",
      a: battingA?.strike_rate,
      b: battingB?.strike_rate,
      digits: 2,
      context: "Strike rate describes scoring speed. Batting role, balls faced and match situation matter when interpreting it.",
    },
    {
      label: "Wickets",
      a: bowlingA?.wickets,
      b: bowlingB?.wickets,
      digits: 0,
      context: "Wickets are cumulative. Bowling matches, innings, overs and role provide important sample context.",
    },
    {
      label: "Bowling economy",
      a: bowlingA?.economy,
      b: bowlingB?.economy,
      digits: 2,
      context: "Economy is runs conceded per over. A higher figure means more runs conceded per over, but phase, role and conditions matter.",
    },
    {
      label: "Bowling average",
      a: bowlingA?.average,
      b: bowlingB?.average,
      digits: 2,
      context: "Bowling average is runs conceded per wicket. Workload and the number of wickets in the sample affect interpretation.",
    },
  ];

  const matchedA = !!dataA?.id;
  const matchedB = !!dataB?.id;
  const battingAvailable = !!battingA || !!battingB;
  const bowlingAvailable = !!bowlingA || !!bowlingB;

  return (
    <section className="mt-10 rounded-2xl border border-[#C9A86A]/25 bg-gradient-to-r from-[#142B47] to-[#0D1D32] p-6 sm:p-10">
      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D2B48C]">
        The TCA verdict · {formatLabels[format]}
      </p>

      <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
        Numbers before narratives.
      </h2>

      <p className="mt-4 max-w-3xl text-sm leading-7 text-[#A9B9CA]">
        This comparison uses the verified records available for {playerA} and {playerB}. It identifies differences in recorded statistics without declaring an overall winner. Playing role, opportunities, opposition and match conditions matter when interpreting performance.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          { name: playerA, matched: matchedA, batting: battingA, bowling: bowlingA },
          { name: playerB, matched: matchedB, batting: battingB, bowling: bowlingB },
        ].map((item) => (
          <div key={item.name} className="rounded-xl border border-[#C9A86A]/20 bg-[#071426]/60 p-4">
            <p className="text-[10px] uppercase tracking-wider text-[#91A6BC]">
              {item.name}
            </p>
            <p className="mt-2 text-sm font-semibold text-[#E8D5B5]">
              {item.matched ? "Identity matched" : "Identity not matched"}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-[#91A6BC]">
              <div>
                <p className="text-[#D2B48C]">Batting</p>
                <p className="mt-1">{item.batting ? `${number(item.batting.matches, 0)} matches` : "No record"}</p>
                <p>{item.batting ? `${number(item.batting.innings, 0)} innings` : "—"}</p>
              </div>
              <div>
                <p className="text-[#D2B48C]">Bowling</p>
                <p className="mt-1">{item.bowling ? `${number(item.bowling.matches, 0)} matches` : "No record"}</p>
                <p>{item.bowling ? `${number(item.bowling.overs, 1)} overs` : "—"}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!matchedA || !matchedB ? (
        <p className="mt-5 rounded-lg border border-[#C9A86A]/20 bg-[#071426]/60 p-4 text-xs leading-6 text-[#A9B9CA]">
          One or both player identities could not be matched to a unique registry ID. Comparisons involving an unmatched player are not treated as verified.
        </p>
      ) : null}

      <div className="mt-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
          Batting sample context
        </p>
        <div className="mt-4 rounded-xl border border-[#C9A86A]/15 bg-[#071426]/60 p-4">
          <p className="text-sm leading-6 text-[#E8D5B5]">
            {sampleDescription(battingA, battingB)}
          </p>
          <p className="mt-3 text-sm leading-6 text-[#A9B9CA]">
            {describeRunsPerMatch(battingA, battingB)}
          </p>
          <p className="mt-3 text-sm leading-6 text-[#A9B9CA]">
            Balls faced: {number(battingA?.balls_faced, 0)} for {playerA} and {number(battingB?.balls_faced, 0)} for {playerB}.
          </p>
          <p className="mt-2 text-sm leading-6 text-[#A9B9CA]">
            Dismissals: {number(battingA?.dismissals, 0)} for {playerA} and {number(battingB?.dismissals, 0)} for {playerB}.
          </p>
        </div>
      </div>

      <div className="mt-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
          Bowling workload context
        </p>
        <div className="mt-4 rounded-xl border border-[#C9A86A]/15 bg-[#071426]/60 p-4">
          <p className="text-sm leading-6 text-[#E8D5B5]">
            {playerA}: {number(bowlingA?.innings, 0)} bowling innings, {number(bowlingA?.overs, 1)} overs, {number(bowlingA?.legal_balls, 0)} legal balls and {number(bowlingA?.runs_conceded, 0)} runs conceded.
          </p>
          <p className="mt-3 text-sm leading-6 text-[#E8D5B5]">
            {playerB}: {number(bowlingB?.innings, 0)} bowling innings, {number(bowlingB?.overs, 1)} overs, {number(bowlingB?.legal_balls, 0)} legal balls and {number(bowlingB?.runs_conceded, 0)} runs conceded.
          </p>
        </div>
      </div>

      <div className="mt-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
          What the numbers show
        </p>

        <div className="mt-4 grid gap-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[#C9A86A]/15 bg-[#071426]/60 p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D2B48C]">
                {metric.label}
              </p>
              <p className="mt-2 break-words text-sm leading-6 text-[#E8D5B5]">
                {metricInterpretation(
                  metric.label,
                  metric.a,
                  metric.b,
                  playerA,
                  playerB,
                  metric.digits
                )}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#8299B1]">
                {metric.context}
              </p>
            </div>
          ))}
        </div>
      </div>

      {!battingAvailable && !bowlingAvailable && (
        <p className="mt-5 rounded-lg bg-[#071426]/70 p-4 text-sm text-[#A9B9CA]">
          No verified batting or bowling records are available for these selected players in this format.
        </p>
      )}

      {bowlingAvailable && (
        <p className="mt-5 rounded-lg border border-[#C9A86A]/15 bg-[#071426]/50 p-4 text-xs leading-6 text-[#A9B9CA]">
          Bowling figures describe only the bowling records available in this dataset. They do not, by themselves, establish a complete assessment of either player's bowling ability.
        </p>
      )}

      <p className="mt-6 text-xs leading-6 text-[#91A6BC]">
        TCA interpretation principle: a statistical difference is evidence about recorded performance, not proof of overall ability. Comparisons require context, role, opportunity and sample size.
      </p>

      <span className="mt-6 inline-flex max-w-full flex-wrap border border-[#D2B48C]/40 px-4 py-3 text-[10px] uppercase leading-5 tracking-[0.2em] text-[#D2B48C]">
        Evidence first · Context matters · Growth over labels
      </span>
    </section>
  );
}

/* =======================================================
   MAIN PLAYER BATTLE PAGE
======================================================= */

export default function PlayerBattlePage() {
  const [playerA, setPlayerA] = useState("Virat Kohli");
  const [playerB, setPlayerB] = useState("Shubman Gill");
  const [format, setFormat] = useState<Format>("ipl");

  const [statistics, setStatistics] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatistics = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/battle", {
        signal,
        cache: "no-store",
      });

      const responseText = await response.text();

      let result: ApiResponse & {
        details?: string;
        error?: string;
      };

      try {
        result = JSON.parse(responseText) as ApiResponse & {
          details?: string;
          error?: string;
        };
      } catch {
        throw new Error(
          `Battle API returned invalid JSON. HTTP ${response.status}. Check app/api/battle/route.ts`
        );
      }

      if (!response.ok || !result.success || !result.formats) {
        throw new Error(
          result.details ||
            result.error ||
            "Unable to load multi-format cricket data."
        );
      }

      setStatistics(result);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load TCA cricket data."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadStatistics(controller.signal);
    return () => controller.abort();
  }, [loadStatistics]);

  const optionsA = useMemo(
    () => players.filter((name) => name !== playerB),
    [playerB]
  );

  const optionsB = useMemo(
    () => players.filter((name) => name !== playerA),
    [playerA]
  );

  const selectedData =
    statistics && format !== "all"
      ? statistics.formats[format]
      : null;

  const playerDataA: PlayerData =
    selectedData && format !== "all"
      ? getPlayerData(selectedData, playerA, format)
      : {};

  const playerDataB: PlayerData =
    selectedData && format !== "all"
      ? getPlayerData(selectedData, playerB, format)
      : {};

  function updateA(value: string) {
    if (value === playerB) setPlayerB(playerA);
    setPlayerA(value);
  }

  function updateB(value: string) {
    if (value === playerA) setPlayerA(playerB);
    setPlayerB(value);
  }

  function swapPlayers() {
    setPlayerA(playerB);
    setPlayerB(playerA);
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#071426] text-[#F4E7D6]">
      <div className="pointer-events-none fixed inset-0 opacity-20">
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-[#1A3D63] blur-[130px]" />
        <div className="absolute -right-40 top-[500px] h-96 w-96 rounded-full bg-[#9A7546] blur-[150px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pt-10 lg:px-12">
        <div className="mb-10 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#8299B1] sm:mb-14">
          <a href="/">TCA</a>
          <span>/</span>
          <span>Interactive Arena</span>
          <span>/</span>
          <span className="text-[#D2B48C]">Player Battle</span>
        </div>

        <header className="mb-12 text-center">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.4em] text-[#D2B48C]">
            The Cricket Alchemist presents
          </p>
          <h1 className="text-5xl font-semibold leading-[0.95] sm:text-7xl">
            THE PLAYER
            <span className="mt-2 block text-[#D2B48C]">BATTLE.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-[#A9B9CA]">
            Two journeys. One arena. Every comparison begins with evidence.
          </p>
          <div className="mx-auto mt-8 h-px w-24 bg-[#D2B48C]/70" />
        </header>

        <section className="mb-6">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#D2B48C]">
            The head-to-head
          </p>
          <h2 className="mt-2 text-xl font-semibold sm:text-2xl">
            Pick your fighters.
          </h2>
        </section>

        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] lg:gap-8">
          <PlayerCard
            key={playerA}
            player={playerA}
            playerNumber="01"
            options={optionsA}
            onChange={updateA}
          />

          <div className="flex flex-col items-center justify-center gap-3 py-3 md:pt-36">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D2B48C]/60 bg-[#0D2037] shadow-xl sm:h-16 sm:w-16">
              <span className="text-lg font-bold tracking-widest text-[#D2B48C]">
                VS
              </span>
            </div>
            <button
              type="button"
              onClick={swapPlayers}
              aria-label="Swap players"
              className="rounded-full border border-[#C9A86A]/30 bg-[#10233B] px-3 py-2 text-[9px] font-semibold uppercase tracking-wider text-[#D2B48C] transition hover:border-[#D2B48C] hover:bg-[#193451]"
            >
              ↔ Swap
            </button>
          </div>

          <PlayerCard
            key={playerB}
            player={playerB}
            playerNumber="02"
            options={optionsB}
            onChange={updateB}
          />
        </div>

        <section className="mt-12 sm:mt-14">
          <div className="mb-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D2B48C]">
              TCA Intelligence
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Pick your battlefield.
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#91A6BC]">
              IPL is not Test. T20I is not ODI. Compare within the same format, or inspect each format separately.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {formatOptions.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => setFormat(option.value)}
                aria-pressed={format === option.value}
                className={`rounded-lg border px-3 py-4 text-[10px] font-semibold tracking-[0.18em] transition ${
                  format === option.value
                    ? "border-[#D2B48C] bg-[#D2B48C] text-[#071426]"
                    : "border-[#C9A86A]/30 bg-[#10233B] text-[#D2B48C] hover:border-[#D2B48C]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
          {loading ? (
            <span className="rounded-full border border-[#C9A86A]/30 px-4 py-2 text-[10px] text-[#D2B48C]">
              Loading verified cricket records...
            </span>
          ) : error ? (
            <span className="rounded-full border border-red-400/30 px-4 py-2 text-[10px] text-red-200">
              Data connection issue
            </span>
          ) : (
            formats.map((item) => (
              <span
                key={item}
                className="rounded-full border border-[#C9A86A]/25 px-3 py-2 text-[9px] tracking-wider text-[#D2B48C]"
              >
                {formatLabels[item]} ·{" "}
                {number(statistics?.formats[item].summary.matches, 0)} matches covered in dataset
              </span>
            ))
          )}
        </div>

        {loading ? (
          <div className="mt-10 rounded-2xl border border-[#C9A86A]/20 bg-[#0D1D32] p-8 text-center text-sm text-[#D2B48C] sm:p-12">
            Loading TCA multi-format cricket intelligence...
          </div>
        ) : error ? (
          <div className="mt-10 rounded-xl border border-red-400/20 bg-red-950/20 p-6">
            <p className="font-semibold text-red-200">
              Unable to load TCA cricket data.
            </p>
            <p className="mt-2 break-words text-sm text-red-200/70">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadStatistics()}
              className="mt-5 border border-red-200/30 px-4 py-2 text-xs text-red-100"
            >
              Retry
            </button>
          </div>
        ) : statistics ? (
          format === "all" ? (
            <AllFormatsComparison
              playerA={playerA}
              playerB={playerB}
              data={statistics}
            />
          ) : selectedData ? (
            <PlayerStatistics
              playerA={playerA}
              playerB={playerB}
              dataA={playerDataA}
              dataB={playerDataB}
              formatLabel={formatLabels[format]}
            />
          ) : null
        ) : null}

        {!loading && !error && statistics && (
          <TcaVerdict
            playerA={playerA}
            playerB={playerB}
            format={format}
            dataA={format === "all" ? undefined : playerDataA}
            dataB={format === "all" ? undefined : playerDataB}
          />
        )}

        <footer className="mt-14 border-t border-[#C9A86A]/20 pt-8 text-center sm:mt-16">
          <p className="text-sm font-semibold tracking-[0.3em] text-[#D2B48C]">
            THE CRICKET ALCHEMIST
          </p>
          <p className="mt-3 text-[10px] tracking-[0.35em] text-[#91A6BC]">
            CRICKET, UNDERSTOOD.
          </p>
          <p className="mt-6 text-[10px] text-[#71869D]">
            © 2026 TCA · Evidence First. Context Matters.
          </p>
        </footer>
      </div>
    </main>
  );
}
