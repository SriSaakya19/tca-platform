
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type {
  CricketFormat,
  ResolvedPlayerCareer,
} from "@/lib/statistics";

type GrowthDimension =
  | "strengths"
  | "opportunities"
  | "pattern"
  | "focus";

type ApiResponse = {
  career: ResolvedPlayerCareer | null;
  source: string;
  note: string;
  error?: string;
};

type FormatValue = "ALL" | CricketFormat;

type FormatRecord = {
  format: CricketFormat;
  label: string;
  record: ResolvedPlayerCareer["formats"][CricketFormat];
};

type InsightBundle = {
  id: GrowthDimension;
  number: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  summary: string;
  icon: string;
  evidence: string[];
  pros: string[];
  improvements: string[];
  nextFocus: string;
  limitation: string;
};

const FORMATS: {
  value: FormatValue;
  label: string;
}[] = [
  { value: "ALL", label: "All Formats" },
  { value: "TEST", label: "Test" },
  { value: "ODI", label: "ODI" },
  { value: "T20I", label: "T20I" },
  { value: "IPL", label: "IPL" },
];

const DIMENSIONS: {
  id: GrowthDimension;
  number: string;
  title: string;
  subtitle: string;
  icon: string;
}[] = [
  {
    id: "strengths",
    number: "01",
    title: "Your Strengths",
    subtitle: "Positive evidence in the record",
    icon: "âœ¦",
  },
  {
    id: "opportunities",
    number: "02",
    title: "Opportunities",
    subtitle: "Measurable areas to investigate",
    icon: "â—Ž",
  },
  {
    id: "pattern",
    number: "03",
    title: "Game Pattern",
    subtitle: "Compare performance across formats",
    icon: "âŒ",
  },
  {
    id: "focus",
    number: "04",
    title: "Your Next Focus",
    subtitle: "One measurable next step",
    icon: "â†—",
  },
];

const VALID_DIMENSIONS: GrowthDimension[] = [
  "strengths",
  "opportunities",
  "pattern",
  "focus",
];

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function validNumber(value: unknown): number | null {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return null;
  }

  return value;
}

function numberText(
  value: number | null | undefined,
  digits = 0,
) {
  if (
    value == null ||
    !Number.isFinite(value)
  ) {
    return "â€”";
  }

  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
}

function safeRate(
  numerator: number | null | undefined,
  denominator: number | null | undefined,
  multiplier = 1,
): number | null {
  const n = validNumber(numerator);
  const d = validNumber(denominator);

  if (n === null || d === null || d <= 0) {
    return null;
  }

  return (n / d) * multiplier;
}

function rateText(value: number | null) {
  return value === null ? "â€”" : value.toFixed(2);
}

function getFormatRecords(
  career: ResolvedPlayerCareer,
): FormatRecord[] {
  return FORMATS
    .filter((item) => item.value !== "ALL")
    .map((item) => ({
      format: item.value as CricketFormat,
      label: item.label,
      record: career.formats[item.value as CricketFormat],
    }));
}

function buildGrowthBundles(
  career: ResolvedPlayerCareer,
  format: FormatValue,
): InsightBundle[] {
  const allRecords = getFormatRecords(career);

  const availableRecords = allRecords.filter(
    ({ record }) => Boolean(record?.batting || record?.bowling),
  );

  const selectedRecords =
    format === "ALL"
      ? availableRecords
      : availableRecords.filter(
          (item) => item.format === format,
        );

  const selectedRecord =
    format === "ALL" ? null : career.formats[format];

  const batting =
    format === "ALL"
      ? career.batting
      : selectedRecord?.batting;

  const bowling =
    format === "ALL"
      ? career.bowling
      : selectedRecord?.bowling;

  const battingRuns = validNumber(batting?.runs);
  const battingBalls = validNumber(batting?.balls_faced);
  const battingInnings = validNumber(batting?.innings);
  const battingDismissals = validNumber(batting?.dismissals);

  const bowlingWickets = validNumber(bowling?.wickets);
  const bowlingInnings = validNumber(bowling?.innings);
  const bowlingBalls = validNumber(bowling?.legal_balls);
  const bowlingEconomy = validNumber(bowling?.economy);

  const battingRate = safeRate(
    battingRuns,
    battingBalls,
    100,
  );

  const battingEvidence = batting
    ? [
        `${numberText(battingRuns)} recorded runs`,
        `${numberText(battingInnings)} batting innings`,
        `${numberText(battingBalls)} balls faced`,
      ]
    : ["Batting record unavailable for this selection"];

  const bowlingEvidence = bowling
    ? [
        `${numberText(bowlingWickets)} recorded wickets`,
        `${numberText(bowlingInnings)} bowling innings`,
        `${numberText(bowlingBalls)} legal deliveries`,
      ]
    : ["Bowling record unavailable for this selection"];

  const formatBatting = allRecords
    .map(({ label, record }) => ({
      label,
      rate: safeRate(
        record?.batting?.runs,
        record?.batting?.balls_faced,
        100,
      ),
      balls: validNumber(record?.batting?.balls_faced),
    }))
    .filter((item) => item.rate !== null);

  const formatBowling = allRecords
    .map(({ label, record }) => ({
      label,
      economy: validNumber(record?.bowling?.economy),
      balls: validNumber(record?.bowling?.legal_balls),
    }))
    .filter((item) => item.economy !== null);

  const selectedLabel =
    FORMATS.find((item) => item.value === format)?.label ??
    "All Formats";

  // STRENGTHS

  const strengthPros: string[] = [];

  if (battingRate !== null) {
    strengthPros.push(
      `Recorded batting strike rate is ${rateText(battingRate)} in ${selectedLabel}.`,
    );
  }

  if (battingRuns !== null && battingInnings !== null) {
    strengthPros.push(
      `${numberText(battingRuns)} runs across ${numberText(battingInnings)} batting innings provide the recorded scoring sample.`,
    );
  }

  if (bowlingWickets !== null && bowlingBalls !== null) {
    strengthPros.push(
      `${numberText(bowlingWickets)} wickets across ${numberText(bowlingBalls)} legal deliveries are available for bowling analysis.`,
    );
  }

  if (bowlingEconomy !== null) {
    strengthPros.push(
      `Recorded bowling economy is ${rateText(bowlingEconomy)} in ${selectedLabel}.`,
    );
  }

  if (strengthPros.length === 0) {
    strengthPros.push(
      "No verified batting or bowling figures are available for this format.",
    );
  }

  const strengthEvidence = [
    ...battingEvidence,
    ...bowlingEvidence,
  ];

  const strengthImprovements: string[] = [];

  if (battingRate !== null) {
    strengthImprovements.push(
      "Compare this scoring rate with the player's other formats and the number of balls faced in each.",
    );
  }

  if (bowlingEconomy !== null) {
    strengthImprovements.push(
      "Compare bowling economy across formats while considering sample size and match conditions.",
    );
  }

  if (strengthImprovements.length === 0) {
    strengthImprovements.push(
      "Additional verified format records are needed before identifying measurable performance patterns.",
    );
  }

  const strengths: InsightBundle = {
    id: "strengths",
    number: "01",
    eyebrow: "POSITIVE EVIDENCE",
    title: "Your Strengths",
    subtitle: "Positive patterns visible in the match record",
    summary:
      battingRate !== null
        ? `${selectedLabel} batting strike rate: ${rateText(battingRate)}.`
        : bowlingWickets !== null
          ? `${numberText(bowlingWickets)} recorded wickets in ${selectedLabel}.`
          : "Explore the positive evidence available in this record.",
    icon: "âœ¦",
    evidence: strengthEvidence,
    pros: strengthPros.slice(0, 2),
    improvements: strengthImprovements.slice(0, 2),
    nextFocus:
      "Compare this contribution with other formats and examine the innings or spells behind the aggregate figure.",
    limitation:
      "Aggregate figures describe recorded outcomes. They do not independently prove technical ability, consistency or match impact.",
  };

  // OPPORTUNITIES

  const opportunityPros: string[] = [];

  if (battingRate !== null) {
    opportunityPros.push(
      `A batting strike rate of ${rateText(battingRate)} gives a measurable starting point for comparison.`,
    );
  }

  if (bowlingEconomy !== null) {
    opportunityPros.push(
      `A bowling economy of ${rateText(bowlingEconomy)} provides a measurable bowling reference.`,
    );
  }

  if (opportunityPros.length === 0) {
    opportunityPros.push(
      "The selected format does not currently contain enough figures for a reliable comparison.",
    );
  }

  const opportunityItems: string[] = [];

  if (format !== "ALL" && battingRate !== null) {
    const otherBatting = formatBatting.filter(
      (item) => item.label !== selectedLabel,
    );

    const comparison = otherBatting.find(
      (item) => item.rate !== null,
    );

    if (comparison?.rate !== null && comparison?.rate !== undefined) {
      const difference = battingRate - comparison.rate;

      opportunityItems.push(
        `Batting strike rate is ${rateText(Math.abs(difference))} ${difference >= 0 ? "higher" : "lower"} than ${comparison.label}. Investigate the role and innings context behind this difference.`,
      );
    }
  }

  if (format !== "ALL" && bowlingEconomy !== null) {
    const otherBowling = formatBowling.filter(
      (item) => item.label !== selectedLabel,
    );

    const comparison = otherBowling.find(
      (item) => item.economy !== null,
    );

    if (
      comparison?.economy !== null &&
      comparison?.economy !== undefined
    ) {
      const difference = bowlingEconomy - comparison.economy;

      opportunityItems.push(
        `Bowling economy is ${rateText(Math.abs(difference))} ${difference >= 0 ? "higher" : "lower"} than ${comparison.label}. Investigate overs, role and match conditions before interpreting the gap.`,
      );
    }
  }

  if (opportunityItems.length === 0 && battingRate !== null) {
    opportunityItems.push(
      `Recorded batting strike rate is ${rateText(battingRate)}. Compare innings-level scoring patterns before identifying an improvement target.`,
    );
  }

  if (opportunityItems.length === 0 && bowlingEconomy !== null) {
    opportunityItems.push(
      `Recorded bowling economy is ${rateText(bowlingEconomy)}. Compare over-by-over data before identifying a control target.`,
    );
  }

  if (opportunityItems.length === 0) {
    opportunityItems.push(
      "More detailed verified match records are needed before calculating a meaningful performance gap.",
    );
  }

  const opportunities: InsightBundle = {
    id: "opportunities",
    number: "02",
    eyebrow: "AREAS TO INVESTIGATE",
    title: "Opportunities",
    subtitle: "Measurable differences worth understanding",
    summary:
      opportunityItems.length > 0
        ? "Explore the measurable differences, not assumptions."
        : "More evidence is needed for comparison.",
    icon: "â—Ž",
    evidence: [
      ...battingEvidence,
      ...bowlingEvidence,
      `Batting strike rate: ${rateText(battingRate)}`,
      `Bowling economy: ${rateText(bowlingEconomy)}`,
    ],
    pros: opportunityPros.slice(0, 2),
    improvements: opportunityItems.slice(0, 2),
    nextFocus:
      "Investigate the match situations behind the largest measurable difference before treating it as a development area.",
    limitation:
      "A difference between formats is not automatically a weakness. Format, role, opposition and sample size matter.",
  };

  // GAME PATTERN

  const patternEvidence = availableRecords.map(
    ({ label, record }) => {
      const sr = safeRate(
        record?.batting?.runs,
        record?.batting?.balls_faced,
        100,
      );

      const economy = validNumber(record?.bowling?.economy);

      return `${label}: Batting SR ${rateText(sr)} Â· Bowling economy ${rateText(economy)}`;
    },
  );

  const patternPros: string[] = [];

  if (formatBatting.length > 0) {
    patternPros.push(
      `Batting strike-rate comparisons are available across ${formatBatting.length} format(s).`,
    );
  }

  if (formatBowling.length > 0) {
    patternPros.push(
      `Bowling economy comparisons are available across ${formatBowling.length} format(s).`,
    );
  }

  if (patternPros.length === 0) {
    patternPros.push(
      "There are not enough format-level records to compare performance.",
    );
  }

  const patternImprovements: string[] = [];

  if (formatBatting.length >= 2) {
    patternImprovements.push(
      "Investigate why batting strike rate changes between formats using innings, role and match context.",
    );
  } else {
    patternImprovements.push(
      "More format-level batting records are required for a meaningful comparison.",
    );
  }

  if (formatBowling.length >= 2) {
    patternImprovements.push(
      "Investigate bowling economy differences using over-by-over and match-situation evidence.",
    );
  } else {
    patternImprovements.push(
      "More format-level bowling records are required for a meaningful comparison.",
    );
  }

  const patterns: InsightBundle = {
    id: "pattern",
    number: "03",
    eyebrow: "FORMAT COMPARISON",
    title: "Game Pattern",
    subtitle: "How recorded rates vary across formats",
    summary:
      formatBatting.length >= 2
        ? "Compare scoring rates across available formats."
        : "Format comparison depends on available records.",
    icon: "âŒ",
    evidence: patternEvidence.length
      ? patternEvidence
      : ["No format-level comparison is available."],
    pros: patternPros.slice(0, 2),
    improvements: patternImprovements,
    nextFocus:
      "Use innings-level and over-level data to understand the match situations behind format differences.",
    limitation:
      "A format comparison is descriptive. It does not establish why a difference occurred.",
  };

  // NEXT FOCUS

  let focusText =
    "Expand verified match-data coverage before creating a player-specific performance target.";

  if (format !== "ALL" && battingRate !== null) {
    focusText =
      `Suggested analysis focus: examine the next 5 recorded ${selectedLabel} innings and track batting strike rate against the current reference of ${rateText(battingRate)}. This is an analysis target, not a predicted result.`;
  } else if (format !== "ALL" && bowlingEconomy !== null) {
    focusText =
      `Suggested analysis focus: examine the next 5 recorded ${selectedLabel} bowling appearances and track economy against the current reference of ${rateText(bowlingEconomy)}. This is an analysis target, not a predicted result.`;
  } else if (battingRate !== null) {
    focusText =
      `Suggested analysis focus: compare the player's batting strike rate of ${rateText(battingRate)} across available formats, then identify the format with the clearest opportunity for deeper analysis.`;
  } else if (bowlingEconomy !== null) {
    focusText =
      `Suggested analysis focus: compare bowling economy of ${rateText(bowlingEconomy)} across available formats and investigate the largest difference.`;
  }

  const focus: InsightBundle = {
    id: "focus",
    number: "04",
    eyebrow: "ONE PRIORITY",
    title: "Your Next Focus",
    subtitle: "One measurable direction for deeper analysis",
    summary: "One focus. Clear evidence. Measurable review.",
    icon: "â†—",
    evidence: [
      `${availableRecords.length} format(s) contain recorded data.`,
      `Batting records: ${formatBatting.length} format(s).`,
      `Bowling records: ${formatBowling.length} format(s).`,
    ],
    pros: [
      "Existing public match records provide a starting reference.",
      "Format-level comparisons can help identify where deeper analysis is useful.",
    ],
    improvements: [
      "Review the suggested focus against actual match records as new data becomes available.",
    ],
    nextFocus: focusText,
    limitation:
      "This is a suggested analysis focus based on public records. It is not a private coaching plan or a guaranteed performance target.",
  };

  return [strengths, opportunities, patterns, focus];
}

function getBars(
  career: ResolvedPlayerCareer,
  metric: "batting" | "bowling",
) {
  const records = getFormatRecords(career);

  return records.map(({ label, record }) => {
    const value =
      metric === "batting"
        ? safeRate(
            record?.batting?.runs,
            record?.batting?.balls_faced,
            100,
          )
        : validNumber(record?.bowling?.economy);

    return { label, value };
  });
}

export default function PlayerGrowthPage() {
  const [playerName, setPlayerName] = useState(
    "Nitish Kumar Reddy",
  );

  const [career, setCareer] =
    useState<ResolvedPlayerCareer | null>(null);

  const [format, setFormat] =
    useState<FormatValue>("ALL");

  const [dimension, setDimension] =
    useState<GrowthDimension>("strengths");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [sourceNote, setSourceNote] = useState("");

  // READ THE HOMEPAGE FOCUS PARAMETER
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedFocus = params.get("focus");

    if (
      requestedFocus &&
      VALID_DIMENSIONS.includes(requestedFocus as GrowthDimension)
    ) {
      setDimension(requestedFocus as GrowthDimension);
    }
  }, []);

  const bundles = useMemo(
    () => (career ? buildGrowthBundles(career, format) : []),
    [career, format],
  );

  const selectedBundle =
    bundles.find((item) => item.id === dimension) ?? null;

  const selectedLabel =
    FORMATS.find((item) => item.value === format)?.label ??
    "All Formats";

  const battingBars = useMemo(
    () => (career ? getBars(career, "batting") : []),
    [career],
  );

  const bowlingBars = useMemo(
    () => (career ? getBars(career, "bowling") : []),
    [career],
  );

  async function analyzePlayer(
    event?: FormEvent<HTMLFormElement>,
  ) {
    event?.preventDefault();

    const cleanName = playerName.trim();

    if (!cleanName) {
      setError("Enter a player name to begin.");
      return;
    }

    setLoading(true);
    setError("");
    setHasSearched(true);
    setCareer(null);
    setSourceNote("");

    try {
      const slug = slugify(cleanName);

      const response = await fetch(
        `/api/growth?player=${encodeURIComponent(
          cleanName,
        )}&slug=${encodeURIComponent(slug)}`,
        { cache: "no-store" },
      );

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.career) {
        throw new Error(
          result.error || "Unable to find this player.",
        );
      }

      setCareer(result.career);
      setSourceNote(result.note || result.source || "");
      setFormat("ALL");

      // Preserve the selected growth dimension.
      // Do not reset it to Strengths here.
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the player.",
      );
    } finally {
      setLoading(false);
    }
  }

  const maxBattingRate = Math.max(
    1,
    ...battingBars.map((item) => item.value ?? 0),
  );

  const maxEconomy = Math.max(
    1,
    ...bowlingBars.map((item) => item.value ?? 0),
  );

  return (
    <main className="growth-page">
      <div className="gold-rule" />

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            THE CRICKET ALCHEMIST / PLAYER INTELLIGENCE
          </span>

          <h1>
            Understand the game.
            <em>Discover the pattern.</em>
          </h1>

          <p>
            Beyond career statistics. Explore what publicly
            available match evidence reveals, what deserves
            further investigation and where deeper analysis
            should begin.
          </p>

          <a href="#growth-workspace" className="hero-link">
            EXPLORE PLAYER GROWTH <span>â†—</span>
          </a>
        </div>

        <div className="hero-art" aria-hidden="true">
          <span className="hero-art-top">TCA / PG</span>
          <span className="hero-art-mark">PG</span>
          <span className="hero-art-bottom">
            EVIDENCE Â· CONTEXT Â· GROWTH
          </span>
          <span className="hero-orbit orbit-one" />
          <span className="hero-orbit orbit-two" />
        </div>
      </section>

      <section className="workspace" id="growth-workspace">
        <div className="workspace-heading">
          <span className="eyebrow">THE GROWTH WORKSPACE</span>
          <h2>Performance, understood.</h2>
          <p>
            Select a player and explore four evidence-led
            perspectives. Career totals remain in the Players
            directory.
          </p>
        </div>

        <form className="player-search" onSubmit={analyzePlayer}>
          <label htmlFor="growth-player">PLAYER</label>

          <div className="search-row">
            <input
              id="growth-player"
              value={playerName}
              onChange={(event) =>
                setPlayerName(event.target.value)
              }
              placeholder="Enter a player name"
              autoComplete="off"
            />

            <button type="submit" disabled={loading}>
              {loading ? "LOADING..." : "ANALYSE PLAYER â†—"}
            </button>
          </div>

          <p className="helper">
            Insights use only the publicly available match records
            returned by the TCA statistics service.
          </p>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
        </form>

        {career && (
          <div className="player-context">
            <div>
              <span className="eyebrow">
                PLAYER RECORD CONNECTED
              </span>
              <h3>{career.playerName}</h3>
              <p>
                Public match-data analysis Â· {selectedLabel}
              </p>
            </div>

            <span className="connected-mark">
              <span /> DATA CONNECTED
            </span>
          </div>
        )}

        <div className="format-area">
          <div>
            <span className="eyebrow">ANALYSIS CONTEXT</span>
            <h3>Choose a format.</h3>
          </div>

          <div
            className="format-selector"
            role="group"
            aria-label="Select cricket format"
          >
            {FORMATS.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => setFormat(item.value)}
                className={
                  format === item.value
                    ? "format-button active"
                    : "format-button"
                }
                aria-pressed={format === item.value}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="framework-heading">
          <span className="eyebrow">
            FOUR DIMENSIONS / TCA PLAYER GROWTH
          </span>
          <h2>Explore the evidence.</h2>
          <p>
            Each dimension offers a different perspective.
            Select a card to explore its findings.
          </p>
        </div>

        <div className="dimension-grid">
          {DIMENSIONS.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setDimension(item.id)}
              className={
                dimension === item.id
                  ? `dimension-card selected ${item.id}`
                  : `dimension-card ${item.id}`
              }
              aria-pressed={dimension === item.id}
            >
              <div className="card-top">
                <span>{item.number} / TCA</span>
                <span className="card-icon">{item.icon}</span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.subtitle}</p>

              <span className="card-action">
                {dimension === item.id
                  ? "CURRENT VIEW â†—"
                  : "EXPLORE â†—"}
              </span>
            </button>
          ))}
        </div>

        <section
          className="analysis-panel"
          aria-live="polite"
          aria-atomic="true"
        >
          {!career ? (
            <div className="empty-state">
              <span className="empty-icon">âœ¦</span>
              <span className="eyebrow">
                YOUR PLAYER INTELLIGENCE
              </span>
              <h3>
                {hasSearched
                  ? "Load a player to continue."
                  : "The evidence starts here."}
              </h3>
              <p>
                Enter a player name to explore public match-data
                evidence across the four growth dimensions.
              </p>
            </div>
          ) : selectedBundle ? (
            <div className="detail-content" key={`${dimension}-${format}`}>
              <header className="analysis-top">
                <div>
                  <span className="eyebrow">
                    {selectedBundle.number} / {selectedBundle.eyebrow}
                  </span>
                  <h2>{selectedBundle.title}</h2>
                  <p>{selectedBundle.subtitle}</p>
                </div>

                <span className="analysis-symbol">
                  {selectedBundle.icon}
                </span>
              </header>

              <div className="summary-line">
                {selectedBundle.summary}
              </div>

              {dimension === "pattern" && (
                <section className="chart-panel">
                  <div className="section-label">
                    <span className="section-symbol">â–¥</span>
                    <h4>Batting strike rate by format</h4>
                  </div>

                  {battingBars.map((item) => (
                    <div className="bar-row" key={`bat-${item.label}`}>
                      <span className="bar-label">{item.label}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill gold-fill"
                          style={{
                            width:
                              item.value === null
                                ? "0%"
                                : `${(item.value / maxBattingRate) * 100}%`,
                          }}
                        />
                      </div>
                      <strong>{rateText(item.value)}</strong>
                    </div>
                  ))}

                  <div className="section-label bowling-label">
                    <span className="section-symbol">â–¥</span>
                    <h4>Bowling economy by format</h4>
                  </div>

                  {bowlingBars.map((item) => (
                    <div className="bar-row" key={`bowl-${item.label}`}>
                      <span className="bar-label">{item.label}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill blue-fill"
                          style={{
                            width:
                              item.value === null
                                ? "0%"
                                : `${(item.value / maxEconomy) * 100}%`,
                          }}
                        />
                      </div>
                      <strong>{rateText(item.value)}</strong>
                    </div>
                  ))}
                </section>
              )}

              <section className="evidence-panel">
                <div className="section-label">
                  <span className="section-symbol">â—ˆ</span>
                  <h4>Evidence from the record</h4>
                </div>

                <div className="evidence-list">
                  {selectedBundle.evidence.map((item, index) => (
                    <div
                      className="evidence-chip"
                      key={`${dimension}-${format}-evidence-${index}`}
                    >
                      <span>âœ“</span>
                      <p>{item || "â€”"}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="analysis-columns">
                <section className="insight-section positive">
                  <div className="section-label">
                    <span className="section-symbol">âœ¦</span>
                    <h4>What the data shows</h4>
                  </div>

                  <div className="insight-items">
                    {selectedBundle.pros.map((item, index) => (
                      <article
                        className="insight-item"
                        key={`${dimension}-pro-${index}`}
                      >
                        <span className="item-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p>{item}</p>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="insight-section attention">
                  <div className="section-label">
                    <span className="section-symbol">â—Ž</span>
                    <h4>Areas to investigate</h4>
                  </div>

                  <div className="insight-items">
                    {selectedBundle.improvements.map((item, index) => (
                      <article
                        className="insight-item"
                        key={`${dimension}-improvement-${index}`}
                      >
                        <span className="item-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p>{item}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              <section className="next-focus-panel">
                <span className="eyebrow">
                  NEXT ANALYSIS / RECOMMENDED FOCUS
                </span>

                <div className="next-focus-content">
                  <span className="next-icon">â†—</span>
                  <p>{selectedBundle.nextFocus}</p>
                </div>
              </section>

              <p className="method-note">
                <strong>Evidence note:</strong>{" "}
                {selectedBundle.limitation}
              </p>

              <div className="privacy-line">
                <span className="privacy-icon">â—ˆ</span>
                Based only on public match data
              </div>
            </div>
          ) : null}
        </section>

        {career && (
          <section className="coverage-panel">
            <span className="eyebrow">SOURCE TRANSPARENCY</span>
            <h3>Understanding the available evidence.</h3>
            <p>
              This report describes the public match records
              available to TCA. It does not access private
              training records, personal goals or confidential
              coaching information.
            </p>

            {sourceNote && (
              <p className="source-note">{sourceNote}</p>
            )}

            <div className="coverage-note">
              Aggregate career records support descriptive
              observations. Innings-level, ball-by-ball and
              match-situation analysis requires the corresponding
              detailed data.
            </div>
          </section>
        )}
      </section>

      <footer className="growth-footer">
        <span>THE CRICKET ALCHEMIST</span>
        <p>CRICKET, UNDERSTOOD.</p>
        <small>
          Public match evidence Â· Context matters Â· Growth over labels
        </small>
      </footer>

      <style jsx>{`
        .growth-page {
          --navy: #0a1931;
          --navy-soft: #102744;
          --navy-card: #142f50;
          --gold: #dcad79;
          --cream: #f4e7d6;
          --blue: #b3cfe5;
          --muted: #91a5b9;
          --line: rgba(220, 173, 121, 0.2);
          min-height: 100vh;
          padding: 0 5.5%;
          color: var(--cream);
          background:
            radial-gradient(ellipse at 80% 5%, rgba(35, 73, 112, 0.25), transparent 36%),
            var(--navy);
          font-family: Arial, Helvetica, sans-serif;
        }

        .gold-rule {
          height: 4px;
          margin: 0 -6.2%;
          background: linear-gradient(90deg, transparent, var(--gold), #f4e7d6, var(--gold), transparent);
        }

        .eyebrow {
          display: block;
          color: var(--gold);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2.1px;
          line-height: 1.7;
        }

        .hero h1,
        .workspace-heading h2,
        .framework-heading h2,
        .analysis-top h2,
        .coverage-panel h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 400;
        }

        .hero {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          align-items: center;
          gap: 50px;
          min-height: 440px;
          padding: 70px 0;
          border-bottom: 1px solid var(--line);
        }

        .hero h1 {
          max-width: 700px;
          margin: 22px 0;
          font-size: clamp(42px, 5.5vw, 72px);
          line-height: 1.1;
          letter-spacing: -2px;
        }

        .hero h1 em {
          display: block;
          color: var(--gold);
          font-weight: 400;
        }

        .hero-content > p {
          max-width: 570px;
          color: var(--blue);
          font-size: 14px;
          line-height: 1.95;
        }

        .hero-link {
          display: inline-flex;
          gap: 18px;
          align-items: center;
          margin-top: 22px;
          padding-bottom: 9px;
          color: var(--gold);
          border-bottom: 1px solid var(--gold);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-decoration: none;
        }

        .hero-art {
          position: relative;
          display: grid;
          place-items: center;
          min-height: 300px;
          overflow: hidden;
          border: 1px solid var(--line);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(220, 173, 121, 0.12), transparent 65%);
        }

        .hero-art-top,
        .hero-art-bottom {
          position: absolute;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 2px;
        }

        .hero-art-top { top: 25px; }
        .hero-art-bottom { bottom: 25px; }

        .hero-art-mark {
          color: rgba(220, 173, 121, 0.9);
          font-family: Georgia, serif;
          font-size: clamp(90px, 13vw, 170px);
          letter-spacing: -12px;
        }

        .hero-orbit {
          position: absolute;
          width: 72%;
          height: 72%;
          border: 1px solid rgba(220, 173, 121, 0.28);
          border-radius: 50%;
        }

        .orbit-two {
          width: 88%;
          height: 88%;
          border-style: dashed;
          opacity: 0.55;
        }

        .workspace {
          max-width: 1320px;
          margin: 0 auto;
          padding: 85px 0;
        }

        .workspace-heading { margin-bottom: 35px; }

        .workspace-heading h2,
        .framework-heading h2 {
          margin: 10px 0;
          font-size: clamp(30px, 4vw, 43px);
        }

        .workspace-heading p,
        .framework-heading p {
          max-width: 650px;
          color: var(--blue);
          font-size: 13px;
          line-height: 1.9;
        }

        .player-search {
          max-width: 850px;
          padding: 25px;
          border: 1px solid var(--line);
          border-radius: 12px;
          background: var(--navy-soft);
        }

        .player-search label {
          display: block;
          margin-bottom: 12px;
          color: var(--gold);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .search-row {
          display: flex;
          gap: 12px;
        }

        .search-row input {
          flex: 1;
          min-width: 0;
          padding: 15px 17px;
          color: var(--cream);
          background: var(--navy);
          border: 1px solid rgba(179, 207, 229, 0.2);
          border-radius: 7px;
          outline: none;
          font-size: 14px;
        }

        .search-row input:focus { border-color: var(--gold); }

        .search-row button {
          padding: 0 22px;
          color: var(--navy);
          background: var(--gold);
          border: 1px solid var(--gold);
          border-radius: 7px;
          cursor: pointer;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .search-row button:disabled {
          cursor: wait;
          opacity: 0.6;
        }

        .helper,
        .source-note {
          color: var(--muted);
          font-size: 11px;
          line-height: 1.8;
        }

        .error-message {
          color: #ffaaa0;
          font-size: 12px;
        }

        .player-context {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-top: 25px;
          padding: 23px 25px;
          border: 1px solid var(--line);
          border-left: 3px solid var(--gold);
          border-radius: 8px;
          background: rgba(20, 47, 80, 0.6);
        }

        .player-context h3 {
          margin: 8px 0 4px;
          font-family: Georgia, serif;
          font-size: 25px;
          font-weight: 400;
        }

        .player-context p {
          margin: 0;
          color: var(--muted);
          font-size: 11px;
        }

        .connected-mark {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .connected-mark span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #80c99a;
        }

        .format-area {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          margin: 55px 0 75px;
        }

        .format-area h3 {
          margin: 8px 0 0;
          font-family: Georgia, serif;
          font-size: 22px;
          font-weight: 400;
        }

        .format-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .format-button {
          padding: 11px 16px;
          color: var(--blue);
          background: transparent;
          border: 1px solid rgba(179, 207, 229, 0.2);
          border-radius: 5px;
          cursor: pointer;
          font-size: 11px;
          transition: 180ms ease;
        }

        .format-button:hover,
        .format-button.active {
          color: var(--navy);
          background: var(--gold);
          border-color: var(--gold);
        }

        .framework-heading { margin-bottom: 27px; }

        .dimension-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .dimension-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 205px;
          padding: 22px;
          text-align: left;
          color: var(--cream);
          background: linear-gradient(145deg, #142f50, #10233e);
          border: 1px solid rgba(179, 207, 229, 0.14);
          border-top: 3px solid var(--gold);
          border-radius: 8px;
          cursor: pointer;
          transition: transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
        }

        .dimension-card.opportunities {
          border-top-color: #6ea6cd;
        }

        .dimension-card:hover {
          transform: translateY(-5px);
          border-color: var(--gold);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.24);
        }

        .dimension-card.selected {
          background: linear-gradient(145deg, #1b3b5e, #112947);
          border-color: var(--gold);
          box-shadow: 0 9px 27px rgba(220, 173, 121, 0.1);
        }

        .dimension-card.opportunities.selected {
          border-color: #6ea6cd;
          box-shadow: 0 9px 27px rgba(110, 166, 205, 0.12);
        }

        .dimension-card:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 4px;
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .card-icon { font-size: 22px; }

        .dimension-card h3 {
          margin: 30px 0 7px;
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 400;
        }

        .dimension-card p {
          margin: 0;
          color: var(--blue);
          font-size: 11px;
          line-height: 1.7;
        }

        .card-action {
          margin-top: auto;
          padding-top: 22px;
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .analysis-panel {
          position: relative;
          width: 100%;
          min-width: 0;
          height: auto;
          margin-top: 25px;
          padding: clamp(22px, 4vw, 42px);
          overflow: visible;
          box-sizing: border-box;
          border: 1px solid rgba(220, 173, 121, 0.2);
          border-top: 3px solid var(--gold);
          border-radius: 10px;
          background: var(--navy-soft);
        }

        .detail-content {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          gap: 24px;
        }

        .empty-state {
          display: grid;
          justify-items: center;
          min-height: 280px;
          align-content: center;
          text-align: center;
        }

        .empty-icon {
          margin-bottom: 20px;
          color: var(--gold);
          font-size: 36px;
        }

        .empty-state h3 {
          margin: 12px 0;
          font-family: Georgia, serif;
          font-size: 29px;
          font-weight: 400;
        }

        .empty-state p {
          max-width: 480px;
          color: var(--blue);
          font-size: 12px;
          line-height: 1.9;
        }

        .analysis-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--line);
        }

        .analysis-top h2 {
          margin: 8px 0;
          font-size: clamp(29px, 4vw, 40px);
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .analysis-top p {
          margin: 0;
          color: var(--blue);
          font-size: 12px;
          line-height: 1.7;
        }

        .analysis-symbol {
          flex-shrink: 0;
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 48px;
        }

        .summary-line {
          padding: 18px 20px;
          color: var(--cream);
          background: rgba(220, 173, 121, 0.08);
          border-left: 3px solid var(--gold);
          font-family: Georgia, serif;
          font-size: clamp(16px, 2vw, 20px);
          line-height: 1.7;
        }

        .chart-panel,
        .evidence-panel {
          width: 100%;
          min-width: 0;
          padding: 22px;
          box-sizing: border-box;
          border: 1px solid rgba(220, 173, 121, 0.18);
          border-radius: 8px;
          background: var(--navy);
        }

        .section-label {
          display: flex;
          align-items: center;
          gap: 11px;
          margin: 0 0 17px;
        }

        .section-symbol {
          flex-shrink: 0;
          color: var(--gold);
          font-size: 19px;
        }

        .section-label h4 {
          margin: 0;
          color: var(--cream);
          font-family: Georgia, serif;
          font-size: 18px;
          font-weight: 400;
          line-height: 1.4;
        }

        .bowling-label { margin-top: 28px; }

        .bar-row {
          display: grid;
          grid-template-columns: 55px minmax(0, 1fr) 55px;
          align-items: center;
          gap: 12px;
          margin: 13px 0;
        }

        .bar-label {
          color: var(--blue);
          font-size: 11px;
        }

        .bar-track {
          height: 10px;
          overflow: hidden;
          border-radius: 10px;
          background: rgba(179, 207, 229, 0.12);
        }

        .bar-fill {
          height: 100%;
          min-width: 0;
          border-radius: 10px;
          transition: width 250ms ease;
        }

        .gold-fill { background: var(--gold); }
        .blue-fill { background: #6ea6cd; }

        .bar-row strong {
          color: var(--cream);
          font-size: 11px;
          text-align: right;
        }

        .evidence-list {
          display: flex;
          flex-flow: row wrap;
          align-items: stretch;
          gap: 12px;
          width: 100%;
          min-width: 0;
        }

        .evidence-chip {
          display: inline-flex;
          flex: 0 1 auto;
          align-items: flex-start;
          gap: 9px;
          max-width: 100%;
          min-width: 0;
          padding: 11px 14px;
          color: var(--blue);
          background: var(--navy-card);
          border: 1px solid rgba(179, 207, 229, 0.15);
          border-radius: 7px;
          box-sizing: border-box;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .evidence-chip span {
          flex-shrink: 0;
          color: var(--gold);
        }

        .evidence-chip p {
          min-width: 0;
          margin: 0;
          font-size: 11px;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }

        .analysis-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 32px;
          width: 100%;
          min-width: 0;
        }

        .insight-section {
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 22px;
          border: 1px solid rgba(179, 207, 229, 0.12);
          border-radius: 8px;
          background: rgba(20, 47, 80, 0.55);
          box-sizing: border-box;
        }

        .insight-section.positive {
          border-top: 3px solid #85bd9b;
        }

        .insight-section.attention {
          border-top: 3px solid #6ea6cd;
        }

        .insight-items {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .insight-item {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          min-width: 0;
          padding: 14px 0;
          border-bottom: 1px solid rgba(179, 207, 229, 0.1);
        }

        .insight-item:last-child { border-bottom: 0; }

        .item-number {
          flex-shrink: 0;
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 13px;
          line-height: 1.8;
        }

        .insight-item p {
          flex: 1;
          min-width: 0;
          margin: 0;
          color: var(--blue);
          font-size: 12px;
          line-height: 1.9;
          overflow-wrap: anywhere;
        }

        .next-focus-panel {
          width: 100%;
          min-width: 0;
          padding: 23px;
          border: 1px solid rgba(220, 173, 121, 0.3);
          border-radius: 8px;
          background: rgba(220, 173, 121, 0.055);
          box-sizing: border-box;
        }

        .next-focus-content {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          margin-top: 15px;
        }

        .next-icon {
          flex-shrink: 0;
          color: var(--gold);
          font-size: 26px;
        }

        .next-focus-content p {
          flex: 1;
          min-width: 0;
          margin: 0;
          color: var(--cream);
          font-family: Georgia, serif;
          font-size: 17px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .method-note {
          width: 100%;
          min-width: 0;
          margin: 0;
          padding: 15px;
          color: var(--muted);
          background: var(--navy);
          border-left: 2px solid var(--gold);
          box-sizing: border-box;
          font-size: 11px;
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .method-note strong { color: var(--gold); }

        .privacy-line {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding-top: 20px;
          color: var(--gold);
          border-top: 1px solid var(--line);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          line-height: 1.7;
          text-align: center;
        }

        .privacy-icon {
          flex-shrink: 0;
          font-size: 16px;
        }

        .coverage-panel {
          margin-top: 25px;
          padding: 26px;
          border: 1px solid rgba(179, 207, 229, 0.12);
          border-radius: 8px;
          background: rgba(20, 47, 80, 0.4);
        }

        .coverage-panel h3 {
          margin: 9px 0;
          font-size: 25px;
        }

        .coverage-panel > p {
          max-width: 850px;
          color: var(--blue);
          font-size: 12px;
          line-height: 1.9;
        }

        .coverage-note {
          margin-top: 16px;
          padding: 14px;
          color: var(--muted);
          background: rgba(10, 25, 49, 0.55);
          border-radius: 5px;
          font-size: 11px;
          line-height: 1.8;
        }

        .growth-footer {
          padding: 40px 0;
          border-top: 1px solid var(--line);
          text-align: center;
        }

        .growth-footer > span {
          color: var(--gold);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .growth-footer p {
          margin: 9px 0;
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .growth-footer small {
          color: var(--muted);
          font-size: 10px;
          letter-spacing: 0.6px;
        }

        @media (max-width: 1050px) {
          .dimension-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .hero {
            grid-template-columns: 1fr 0.7fr;
          }
        }

        @media (max-width: 760px) {
          .analysis-columns {
            grid-template-columns: minmax(0, 1fr);
            gap: 20px;
          }
        }

        @media (max-width: 700px) {
          .growth-page { padding: 0 5%; }

          .hero {
            grid-template-columns: 1fr;
            gap: 30px;
            padding: 55px 0;
          }

          .hero-art { min-height: 230px; }

          .player-context {
            align-items: flex-start;
            flex-direction: column;
          }

          .format-area {
            align-items: flex-start;
            flex-direction: column;
            margin: 42px 0 55px;
          }
        }

        @media (max-width: 480px) {
          .dimension-grid { grid-template-columns: 1fr; }

          .search-row { flex-direction: column; }

          .search-row button { min-height: 46px; }

          .dimension-card { min-height: 175px; }

          .analysis-panel { padding: 18px; }

          .chart-panel,
          .evidence-panel,
          .insight-section,
          .next-focus-panel {
            padding: 16px;
          }

          .evidence-list { gap: 10px; }

          .evidence-chip {
            flex: 1 1 100%;
            width: 100%;
          }

          .analysis-columns { gap: 16px; }

          .analysis-top h2 { font-size: 29px; }

          .analysis-symbol { font-size: 36px; }

          .privacy-line { font-size: 9px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .dimension-card,
          .format-button,
          .search-row button,
          .bar-fill {
            transition: none;
          }

          .dimension-card:hover { transform: none; }
        }
      `}</style>
    </main>
  );
}
