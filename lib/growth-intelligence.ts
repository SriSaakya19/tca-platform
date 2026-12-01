
export type GrowthFormat = "Test" | "ODI" | "T20I" | "IPL";

export type PlayerFormatEvidence = {
  format: GrowthFormat;
  batting: {
    innings: number;
    runs: number;
    ballsFaced: number;
    dismissals: number;
    notOuts: number;
  } | null;
  bowling: {
    innings: number;
    wickets: number;
    legalBalls: number;
    runsConceded: number;
  } | null;
};

export type GrowthInsight = {
  title: string;
  explanation: string;
  evidence: string;
  interpretation: string;
  priority: "positive" | "attention" | "next";
};

export type GrowthReport = {
  strengths: GrowthInsight[];
  opportunities: GrowthInsight[];
  patterns: GrowthInsight[];
  nextFocus: GrowthInsight[];
  coverage: string[];
  limitations: string[];
};

const MIN_BATTING_INNINGS = 10;
const MIN_BOWLING_INNINGS = 10;
const MIN_BATTING_BALLS = 100;
const MIN_BOWLING_BALLS = 120;

function safeNumber(value: number): number {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function formatRate(value: number): string {
  return value.toFixed(1);
}

function getBattingTotals(rows: PlayerFormatEvidence[]) {
  const valid = rows.filter((row) => row.batting !== null);

  return valid.reduce(
    (total, row) => {
      const batting = row.batting!;

      total.innings += safeNumber(batting.innings);
      total.runs += safeNumber(batting.runs);
      total.balls += safeNumber(batting.ballsFaced);
      total.dismissals += safeNumber(batting.dismissals);
      total.notOuts += safeNumber(batting.notOuts);

      return total;
    },
    {
      innings: 0,
      runs: 0,
      balls: 0,
      dismissals: 0,
      notOuts: 0,
    },
  );
}

function getBowlingTotals(rows: PlayerFormatEvidence[]) {
  const valid = rows.filter((row) => row.bowling !== null);

  return valid.reduce(
    (total, row) => {
      const bowling = row.bowling!;

      total.innings += safeNumber(bowling.innings);
      total.wickets += safeNumber(bowling.wickets);
      total.balls += safeNumber(bowling.legalBalls);
      total.runsConceded += safeNumber(bowling.runsConceded);

      return total;
    },
    {
      innings: 0,
      wickets: 0,
      balls: 0,
      runsConceded: 0,
    },
  );
}

function getFormatName(rows: PlayerFormatEvidence[]) {
  return rows.map((row) => row.format).join(", ");
}

export function generateGrowthReport(
  rows: PlayerFormatEvidence[],
): GrowthReport {
  const strengths: GrowthInsight[] = [];
  const opportunities: GrowthInsight[] = [];
  const patterns: GrowthInsight[] = [];
  const nextFocus: GrowthInsight[] = [];
  const coverage: string[] = [];
  const limitations: string[] = [];

  if (!rows.length) {
    return {
      strengths,
      opportunities,
      patterns,
      nextFocus: [
        {
          title: "Build the evidence base",
          explanation:
            "Verified player statistics are not available for the selected view yet.",
          evidence: "No usable format-level records found.",
          interpretation:
            "A meaningful growth assessment needs verified match evidence first.",
          priority: "next",
        },
      ],
      coverage: ["No usable player records found."],
      limitations: [
        "No performance conclusions can be drawn without verified records.",
      ],
    };
  }

  const batting = getBattingTotals(rows);
  const bowling = getBowlingTotals(rows);

  const battingStrikeRate =
    batting.balls > 0
      ? (batting.runs / batting.balls) * 100
      : null;

  const battingAverage =
    batting.dismissals > 0
      ? batting.runs / batting.dismissals
      : null;

  const bowlingEconomy =
    bowling.balls > 0
      ? (bowling.runsConceded / bowling.balls) * 6
      : null;

  const bowlingStrikeRate =
    bowling.wickets > 0
      ? bowling.balls / bowling.wickets
      : null;

  if (batting.innings > 0) {
    coverage.push(
      `Batting evidence: ${batting.innings} innings across ${getFormatName(rows)}.`,
    );
  }

  if (bowling.innings > 0) {
    coverage.push(
      `Bowling evidence: ${bowling.innings} innings across ${getFormatName(rows)}.`,
    );
  }

  // STRENGTHS

  if (
    batting.innings >= MIN_BATTING_INNINGS &&
    batting.balls >= MIN_BATTING_BALLS &&
    battingStrikeRate !== null
  ) {
    strengths.push({
      title: "Established batting contribution",
      explanation:
        "The available record provides a meaningful sample for examining the player's batting contribution.",
      evidence:
        `${batting.innings} innings, ${batting.runs} runs and ${batting.balls} balls faced. Strike rate: ${formatRate(battingStrikeRate)}.`,
      interpretation:
        "Use this as a starting point for deeper analysis of scoring methods, match situations and consistency.",
      priority: "positive",
    });
  }

  if (
    bowling.innings >= MIN_BOWLING_INNINGS &&
    bowling.balls >= MIN_BOWLING_BALLS &&
    bowling.wickets > 0
  ) {
    strengths.push({
      title: "Documented wicket-taking contribution",
      explanation:
        "The bowling record contains enough innings and legal deliveries for an initial wicket-taking assessment.",
      evidence:
        `${bowling.innings} bowling innings, ${bowling.wickets} wickets and ${bowling.balls} legal deliveries.`,
      interpretation:
        "The next step is to investigate dismissal methods, bowling phases and opposition context.",
      priority: "positive",
    });
  }

  // OPPORTUNITIES

  if (
    batting.innings >= MIN_BATTING_INNINGS &&
    batting.dismissals > 0 &&
    battingAverage !== null
  ) {
    opportunities.push({
      title: "Investigate dismissal and conversion patterns",
      explanation:
        "The aggregate record can identify how often innings end in a dismissal, but cannot explain the circumstances behind those dismissals.",
      evidence:
        `${batting.runs} runs across ${batting.dismissals} dismissals and ${batting.notOuts} not-out innings.`,
      interpretation:
        "Explore dismissal types, scores at dismissal and innings context before recommending a specific batting adjustment.",
      priority: "attention",
    });
  }

  if (
    batting.balls >= MIN_BATTING_BALLS &&
    battingStrikeRate !== null
  ) {
    opportunities.push({
      title: "Explore scoring options by match situation",
      explanation:
        "An overall scoring rate cannot show whether scoring changes against pace, spin, field settings or match pressure.",
      evidence:
        `${batting.balls} balls faced across the available record.`,
      interpretation:
        "A delivery-level breakdown can reveal where scoring opportunities are being created or missed.",
      priority: "attention",
    });
  }

  if (
    bowling.balls >= MIN_BOWLING_BALLS &&
    bowlingEconomy !== null
  ) {
    opportunities.push({
      title: "Investigate bowling control by phase",
      explanation:
        "Overall bowling economy does not identify when runs are conceded or how the field and match situation affect control.",
      evidence:
        `${bowling.balls} legal deliveries and ${bowling.runsConceded} recorded runs conceded.`,
      interpretation:
        "Compare powerplay, middle-over and death-over performance before identifying specific development areas.",
      priority: "attention",
    });
  }

  // GAME PATTERN

  const battingFormats = rows.filter(
    (row) =>
      row.batting &&
      row.batting.innings >= MIN_BATTING_INNINGS &&
      row.batting.ballsFaced >= MIN_BATTING_BALLS,
  );

  const bowlingFormats = rows.filter(
    (row) =>
      row.bowling &&
      row.bowling.innings >= MIN_BOWLING_INNINGS &&
      row.bowling.legalBalls >= MIN_BOWLING_BALLS,
  );

  if (battingFormats.length >= 2) {
    patterns.push({
      title: "Compare batting across formats",
      explanation:
        "The player has sufficient batting records in multiple formats for a format-level comparison.",
      evidence: battingFormats
        .map((row) => {
          const b = row.batting!;
          const rate =
            b.ballsFaced > 0
              ? (b.runs / b.ballsFaced) * 100
              : 0;

          return `${row.format}: ${formatRate(rate)} strike rate`;
        })
        .join(" · "),
      interpretation:
        "Differences between formats should be interpreted alongside role, opposition and match conditions.",
      priority: "positive",
    });
  }

  if (bowlingFormats.length >= 2) {
    patterns.push({
      title: "Compare bowling across formats",
      explanation:
        "The available bowling sample supports an initial comparison between formats.",
      evidence: bowlingFormats
        .map((row) => {
          const b = row.bowling!;
          const economy =
            b.legalBalls > 0
              ? (b.runsConceded / b.legalBalls) * 6
              : 0;

          return `${row.format}: ${formatRate(economy)} economy`;
        })
        .join(" · "),
      interpretation:
        "A format comparison is not a substitute for examining overs, match phases and bowling role.",
      priority: "positive",
    });
  }

  if (!patterns.length) {
    limitations.push(
      "Format-level pattern comparison needs sufficient records in at least two formats.",
    );
  }

  // NEXT FOCUS

  if (batting.innings > 0) {
    nextFocus.push({
      title: "Build an innings-level batting view",
      explanation:
        "Identify how the player's innings develop, including starts, progression and dismissals.",
      evidence:
        "Current aggregate batting records do not preserve individual innings progression.",
      interpretation:
        "Use innings-level data to distinguish consistent patterns from isolated performances.",
      priority: "next",
    });
  }

  if (bowling.innings > 0) {
    nextFocus.push({
      title: "Build a spell-level bowling view",
      explanation:
        "Investigate bowling spells, over-by-over control and wicket-taking periods.",
      evidence:
        "Current aggregate bowling records do not preserve complete spell sequences.",
      interpretation:
        "Use ball-by-ball evidence to assess bowling performance in its match context.",
      priority: "next",
    });
  }

  nextFocus.push({
    title: "Add match-situation context",
    explanation:
      "Explore opposition strength, innings stage, score pressure and match conditions.",
    evidence:
      "Career aggregates alone cannot establish these contextual patterns.",
    interpretation:
      "Context helps avoid misleading conclusions from raw averages and totals.",
    priority: "next",
  });

  if (!strengths.length) {
    limitations.push(
      "The available sample does not yet meet the minimum thresholds for a positive evidence statement.",
    );
  }

  limitations.push(
    "This is an initial aggregate-data assessment, not a complete technical or coaching evaluation.",
  );

  return {
    strengths,
    opportunities,
    patterns,
    nextFocus,
    coverage,
    limitations,
  };
}
