
"use client";

import { useMemo, useState } from "react";
import type {
  BattingRecord,
  BowlingRecord,
  CricketFormat,
  PlayerCareerStatistics,
} from "@/lib/statistics";

type FormatOption = CricketFormat | "ALL";
type Tab = "overview" | "batting" | "bowling" | "insights";

type Props = {
  playerName: string;
  career: PlayerCareerStatistics | null;
  roleGroup?: string;
};

type BattingStats = Pick<
  BattingRecord,
  | "matches"
  | "innings"
  | "runs"
  | "balls_faced"
  | "average"
  | "strike_rate"
  | "fours"
  | "sixes"
  | "dismissals"
  | "not_outs"
>;

type BowlingStats = Pick<
  BowlingRecord,
  | "matches"
  | "innings"
  | "legal_balls"
  | "overs"
  | "runs_conceded"
  | "wickets"
  | "average"
  | "economy"
  | "strike_rate"
> & {
  dismissal_types: Record<string, number>;
};

const FORMATS: { value: CricketFormat; label: string }[] = [
  { value: "TEST", label: "TEST" },
  { value: "ODI", label: "ODI" },
  { value: "T20I", label: "T20I" },
  { value: "IPL", label: "IPL" },
];

function valueOf(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function num(value: number | null | undefined, digits = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";

  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
  });
}

function percentage(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}

function formatName(format: FormatOption): string {
  return format === "ALL" ? "ALL FORMATS" : format;
}

function Metric({
  label,
  value,
  detail,
  accent = false,
}: {
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <article className={`metric ${accent ? "metric-accent" : ""}`}>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-detail">{detail}</span>
    </article>
  );
}

function EmptyState({ title }: { title: string }) {
  return (
    <div className="empty-state">
      <span className="empty-symbol">—</span>
      <h3>{title}</h3>
      <p>
        TCA will display this section when a verified record is available.
        Missing records are not treated as zero.
      </p>
    </div>
  );
}

function RecordRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="record-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function HorizontalBar({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  return (
    <div className="chart-row">
      <div className="chart-label">
        <span>{label}</span>
        <strong>{num(value, 0)}</strong>
      </div>
      <div className="chart-track">
        <div
          className="chart-fill"
          style={{ width: `${percentage(value, total)}%` }}
        />
      </div>
    </div>
  );
}

function getBattingStats(
  record: BattingRecord | null | undefined
): BattingStats | null {
  if (!record) return null;

  return {
    matches: valueOf(record.matches),
    innings: valueOf(record.innings),
    runs: valueOf(record.runs),
    balls_faced: valueOf(record.balls_faced),
    average: record.average,
    strike_rate: record.strike_rate,
    fours: valueOf(record.fours),
    sixes: valueOf(record.sixes),
    dismissals: valueOf(record.dismissals),
    not_outs: valueOf(record.not_outs),
  };
}

function getBowlingStats(
  record: BowlingRecord | null | undefined
): BowlingStats | null {
  if (!record) return null;

  return {
    matches: valueOf(record.matches),
    innings: valueOf(record.innings),
    legal_balls: valueOf(record.legal_balls),
    overs: valueOf(record.overs),
    runs_conceded: valueOf(record.runs_conceded),
    wickets: valueOf(record.wickets),
    average: record.average,
    economy: record.economy,
    strike_rate: record.strike_rate,
    dismissal_types: (record.dismissal_types ?? {}) as Record<string, number>,
  };
}

function aggregateBatting(
  records: (BattingRecord | null | undefined)[]
): BattingStats | null {
  const available = records
    .map(getBattingStats)
    .filter((record): record is BattingStats => record !== null);

  if (!available.length) return null;

  const total = available.reduce(
    (sum, record) => ({
      matches: sum.matches + record.matches,
      innings: sum.innings + record.innings,
      runs: sum.runs + record.runs,
      balls_faced: sum.balls_faced + record.balls_faced,
      fours: sum.fours + record.fours,
      sixes: sum.sixes + record.sixes,
      dismissals: sum.dismissals + record.dismissals,
      not_outs: sum.not_outs + record.not_outs,
    }),
    {
      matches: 0,
      innings: 0,
      runs: 0,
      balls_faced: 0,
      fours: 0,
      sixes: 0,
      dismissals: 0,
      not_outs: 0,
    }
  );

  return {
    ...total,
    average:
      total.dismissals > 0 ? total.runs / total.dismissals : null,
    strike_rate:
      total.balls_faced > 0
        ? (total.runs / total.balls_faced) * 100
        : null,
  };
}

function aggregateBowling(
  records: (BowlingRecord | null | undefined)[]
): BowlingStats | null {
  const available = records
    .map(getBowlingStats)
    .filter((record): record is BowlingStats => record !== null);

  if (!available.length) return null;

  const total = available.reduce(
    (sum, record) => {
      Object.entries(record.dismissal_types).forEach(([type, count]) => {
        sum.dismissal_types[type] =
          (sum.dismissal_types[type] ?? 0) + valueOf(count);
      });

      sum.matches += record.matches;
      sum.innings += record.innings;
      sum.legal_balls += record.legal_balls;
      sum.runs_conceded += record.runs_conceded;
      sum.wickets += record.wickets;

      return sum;
    },
    {
      matches: 0,
      innings: 0,
      legal_balls: 0,
      runs_conceded: 0,
      wickets: 0,
      dismissal_types: {} as Record<string, number>,
    }
  );

  return {
    ...total,
    overs: total.legal_balls / 6,
    average:
      total.wickets > 0
        ? total.runs_conceded / total.wickets
        : null,
    economy:
      total.legal_balls > 0
        ? (total.runs_conceded / total.legal_balls) * 6
        : null,
    strike_rate:
      total.wickets > 0
        ? total.legal_balls / total.wickets
        : null,
  };
}

export default function PlayerPerformanceDashboard({
  playerName,
  career,
  roleGroup,
}: Props) {
  const [activeFormat, setActiveFormat] = useState<FormatOption>("ALL");
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const allFormatRecords = useMemo(() => {
    const battingRecords = FORMATS.map(
      (item) => career?.formats?.[item.value]?.batting
    );

    const bowlingRecords = FORMATS.map(
      (item) => career?.formats?.[item.value]?.bowling
    );

    return {
      batting: aggregateBatting(battingRecords),
      bowling: aggregateBowling(bowlingRecords),
    };
  }, [career]);

  const selectedRecords = useMemo(() => {
    if (activeFormat === "ALL") return allFormatRecords;

    const formatRecord = career?.formats?.[activeFormat];

    return {
      batting: getBattingStats(formatRecord?.batting),
      bowling: getBowlingStats(formatRecord?.bowling),
    };
  }, [activeFormat, career, allFormatRecords]);

  const batting = selectedRecords.batting;
  const bowling = selectedRecords.bowling;

  const availableFormats = FORMATS.filter((item) => {
    const record = career?.formats?.[item.value];
    return Boolean(record?.batting || record?.bowling);
  });

  const hasData = Boolean(batting || bowling);
  const currentLabel = formatName(activeFormat);

  const boundaryRuns = batting
    ? batting.fours * 4 + batting.sixes * 6
    : 0;

  const fourRuns = batting ? batting.fours * 4 : 0;
  const sixRuns = batting ? batting.sixes * 6 : 0;
  const otherRuns = batting
    ? Math.max(0, batting.runs - boundaryRuns)
    : 0;

  const boundaryShare =
    batting && batting.runs > 0
      ? percentage(boundaryRuns, batting.runs)
      : null;

  const fourShare = percentage(fourRuns, boundaryRuns);
  const sixShare = percentage(sixRuns, boundaryRuns);

  const dismissalEntries = bowling
    ? Object.entries(bowling.dismissal_types)
        .filter(([, value]) => Number.isFinite(value) && value > 0)
        .sort((a, b) => b[1] - a[1])
    : [];

  const dismissalTotal = dismissalEntries.reduce(
    (sum, [, value]) => sum + value,
    0
  );

  const formatSummary = FORMATS.map((item) => {
    const record = career?.formats?.[item.value];

    return {
      ...item,
      batting: record?.batting ?? null,
      bowling: record?.bowling ?? null,
      available: Boolean(record?.batting || record?.bowling),
    };
  });

  const battingInsights: string[] = [];

  if (batting) {
    if (batting.innings > 0) {
      battingInsights.push(
        `${num(batting.runs, 0)} runs across ${num(batting.innings, 0)} innings.`
      );
    }

    if (batting.dismissals > 0 && batting.average != null) {
      battingInsights.push(
        `Recorded batting average: ${num(batting.average)} runs per dismissal.`
      );
    }

    if (batting.balls_faced > 0 && batting.strike_rate != null) {
      battingInsights.push(
        `Scoring rate: ${num(batting.strike_rate)} runs per 100 balls.`
      );
    }

    if (boundaryShare !== null) {
      battingInsights.push(
        `${num(boundaryShare)}% of recorded runs came through fours and sixes.`
      );
    }

    if (batting.innings > 0 && batting.innings < 10) {
      battingInsights.push(
        "This is a limited innings sample. Long-term consistency conclusions need more evidence."
      );
    }
  }

  const bowlingInsights: string[] = [];

  if (bowling) {
    bowlingInsights.push(
      `${num(bowling.wickets, 0)} wickets from ${num(bowling.legal_balls, 0)} legal deliveries.`
    );

    if (bowling.economy != null) {
      bowlingInsights.push(
        `Recorded economy rate: ${num(bowling.economy)} runs per over.`
      );
    }

    if (bowling.average != null) {
      bowlingInsights.push(
        `Recorded bowling average: ${num(bowling.average)} runs per wicket.`
      );
    }

    if (bowling.innings > 0 && bowling.innings < 10) {
      bowlingInsights.push(
        "This is a limited bowling sample. More innings are needed for stronger conclusions."
      );
    }
  }

  return (
    <div className="tca-dashboard">
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">THE CRICKET ALCHEMIST / PLAYER INTELLIGENCE</span>
          <h2>{playerName}</h2>
          <p>{roleGroup ?? "PLAYER"} · CAREER PERFORMANCE ANALYSIS</p>
        </div>

        <div className="source-status">
          <span className="status-dot" />
          VERIFIED RECORDS
        </div>
      </header>

      <section className="format-section">
        <div className="format-heading">
          <div>
            <span className="eyebrow">CAREER FORMAT SELECTOR</span>
            <h3>Explore every format.</h3>
          </div>
          <span className="format-count">
            {availableFormats.length} / 4 FORMATS AVAILABLE
          </span>
        </div>

        <div className="format-selector">
          <button
            type="button"
            className={activeFormat === "ALL" ? "format active all-format" : "format all-format"}
            onClick={() => setActiveFormat("ALL")}
            aria-pressed={activeFormat === "ALL"}
          >
            ALL FORMATS
            <span className="format-dot available" />
          </button>

          {FORMATS.map((item) => {
            const exists = formatSummary.find(
              (entry) => entry.value === item.value
            )?.available;

            return (
              <button
                key={item.value}
                type="button"
                className={
                  activeFormat === item.value ? "format active" : "format"
                }
                onClick={() => setActiveFormat(item.value)}
                aria-pressed={activeFormat === item.value}
              >
                {item.label}
                <span
                  className={
                    exists ? "format-dot available" : "format-dot"
                  }
                />
              </button>
            );
          })}
        </div>

        <p className="format-caption">
          {activeFormat === "ALL"
            ? "COMBINED CAREER VIEW · AGGREGATED FROM AVAILABLE VERIFIED FORMATS"
            : `${currentLabel} · ${
                hasData
                  ? "VERIFIED RECORD AVAILABLE"
                  : "NO VERIFIED RECORD MAPPED"
              }`}
        </p>
      </section>

      {activeFormat === "ALL" && (
        <section className="format-overview">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CAREER AT A GLANCE</span>
              <h3>The bigger picture.</h3>
            </div>
            <span className="section-tag">ALL FORMATS</span>
          </div>

          <div className="format-summary-grid">
            {formatSummary.map((item) => (
              <button
                type="button"
                key={item.value}
                className={`format-summary-card ${
                  item.available ? "has-record" : "no-record"
                }`}
                onClick={() => setActiveFormat(item.value)}
              >
                <span className="summary-format">{item.label}</span>
                {item.available ? (
                  <>
                    <strong>
                      {num(item.batting?.runs, 0)}
                      <small> runs</small>
                    </strong>
                    <span className="summary-detail">
                      {item.bowling
                        ? `${num(item.bowling.wickets, 0)} wickets`
                        : "Batting record"}
                    </span>
                  </>
                ) : (
                  <>
                    <strong>—</strong>
                    <span className="summary-detail">No mapped record</span>
                  </>
                )}
                <span className="summary-link">
                  {item.available ? "VIEW FORMAT →" : "NOT AVAILABLE"}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <nav className="tabs" aria-label="Performance sections">
        {(
          ["overview", "batting", "bowling", "insights"] as Tab[]
        ).map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? "tab active" : "tab"}
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
          >
            {tab === "overview" ? "OVERVIEW" : tab.toUpperCase()}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / PERFORMANCE OVERVIEW</span>
              <h3>{currentLabel.toLowerCase()} performance.</h3>
            </div>
            <span className="section-tag">{currentLabel}</span>
          </div>

          {!hasData ? (
            <EmptyState title="No verified performance record" />
          ) : (
            <>
              {batting && (
                <div className="overview-block">
                  <div className="overview-title">
                    <span className="eyebrow">BATTING RECORD</span>
                    <span className="mini-tag">BAT</span>
                  </div>

                  <div className="metrics-grid">
                    <Metric
                      label="RUNS"
                      value={num(batting.runs, 0)}
                      detail="Total career runs"
                      accent
                    />
                    <Metric
                      label="AVERAGE"
                      value={num(batting.average)}
                      detail="Runs per dismissal"
                    />
                    <Metric
                      label="STRIKE RATE"
                      value={num(batting.strike_rate)}
                      detail="Runs per 100 balls"
                    />
                    <Metric
                      label="INNINGS"
                      value={num(batting.innings, 0)}
                      detail={`${num(batting.not_outs, 0)} not outs`}
                    />
                  </div>
                </div>
              )}

              {bowling && (
                <div className="overview-block">
                  <div className="overview-title">
                    <span className="eyebrow">BOWLING RECORD</span>
                    <span className="mini-tag gold-tag">BOWL</span>
                  </div>

                  <div className="metrics-grid">
                    <Metric
                      label="WICKETS"
                      value={num(bowling.wickets, 0)}
                      detail="Credited bowler wickets"
                      accent
                    />
                    <Metric
                      label="AVERAGE"
                      value={num(bowling.average)}
                      detail="Runs per wicket"
                    />
                    <Metric
                      label="ECONOMY"
                      value={num(bowling.economy)}
                      detail="Runs per over"
                    />
                    <Metric
                      label="STRIKE RATE"
                      value={num(bowling.strike_rate)}
                      detail="Balls per wicket"
                    />
                  </div>
                </div>
              )}

              <div className="overview-note">
                <span className="note-mark">TCA</span>
                <p>
                  This overview uses verified aggregate records for{" "}
                  <strong>{currentLabel}</strong>. Batting and bowling
                  statistics are displayed independently when available.
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === "batting" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="eyebrow">02 / BATTING INTELLIGENCE</span>
              <h3>Understand the scoring.</h3>
            </div>
            <span className="section-tag">{currentLabel}</span>
          </div>

          {!batting ? (
            <EmptyState title="No verified batting record" />
          ) : (
            <>
              <div className="metrics-grid">
                <Metric label="TOTAL RUNS" value={num(batting.runs, 0)} detail="Career runs" accent />
                <Metric label="AVERAGE" value={num(batting.average)} detail="Runs per dismissal" />
                <Metric label="STRIKE RATE" value={num(batting.strike_rate)} detail="Runs per 100 balls" />
                <Metric label="INNINGS" value={num(batting.innings, 0)} detail={`${num(batting.not_outs, 0)} not outs`} />
                <Metric label="BALLS FACED" value={num(batting.balls_faced, 0)} detail="Recorded deliveries faced" />
                <Metric label="DISMISSALS" value={num(batting.dismissals, 0)} detail="Recorded dismissals" />
              </div>

              <div className="visual-grid">
                <article className="visual-panel">
                  <span className="eyebrow">SCORING COMPOSITION</span>
                  <h4>Where do the runs come from?</h4>
                  <p className="panel-subtitle">
                    Recorded runs from fours, sixes and other scoring shots
                  </p>

                  <div className="composition-bar">
                    <div
                      className="composition-segment fours"
                      style={{
                        width: `${percentage(fourRuns, batting.runs)}%`,
                      }}
                    />
                    <div
                      className="composition-segment sixes"
                      style={{
                        width: `${percentage(sixRuns, batting.runs)}%`,
                      }}
                    />
                    <div
                      className="composition-segment other"
                      style={{
                        width: `${percentage(otherRuns, batting.runs)}%`,
                      }}
                    />
                  </div>

                  <div className="legend">
                    <div>
                      <span className="legend-dot blue" />
                      <span>FOURS · {num(batting.fours, 0)}</span>
                      <strong>{num(fourRuns, 0)} runs</strong>
                    </div>
                    <div>
                      <span className="legend-dot gold" />
                      <span>SIXES · {num(batting.sixes, 0)}</span>
                      <strong>{num(sixRuns, 0)} runs</strong>
                    </div>
                    <div>
                      <span className="legend-dot muted" />
                      <span>OTHER RUNS</span>
                      <strong>{num(otherRuns, 0)} runs</strong>
                    </div>
                  </div>

                  <div className="chart-total">
                    <span>BOUNDARY CONTRIBUTION</span>
                    <strong>
                      {boundaryShare === null
                        ? "—"
                        : `${num(boundaryShare)}%`}
                    </strong>
                  </div>
                </article>

                <article className="visual-panel">
                  <span className="eyebrow">CAREER RECORD</span>
                  <h4>Batting summary.</h4>
                  <RecordRow label="Matches" value={num(batting.matches, 0)} />
                  <RecordRow label="Innings" value={num(batting.innings, 0)} />
                  <RecordRow label="Not outs" value={num(batting.not_outs, 0)} />
                  <RecordRow label="Dismissals" value={num(batting.dismissals, 0)} />
                  <RecordRow label="Fours" value={num(batting.fours, 0)} />
                  <RecordRow label="Sixes" value={num(batting.sixes, 0)} />
                  <RecordRow label="Total boundaries" value={num(batting.fours + batting.sixes, 0)} />
                </article>
              </div>

              <div className="insight-strip">
                <span className="eyebrow">TCA SCORING OBSERVATION</span>
                <p>
                  {boundaryShare === null
                    ? "Boundary contribution cannot be calculated from the available batting record."
                    : `${num(boundaryShare)}% of recorded runs came through boundaries. This describes scoring composition, not overall batting quality.`}
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === "bowling" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="eyebrow">03 / BOWLING INTELLIGENCE</span>
              <h3>Understand the bowling.</h3>
            </div>
            <span className="section-tag">{currentLabel}</span>
          </div>

          {!bowling ? (
            <EmptyState title="No verified bowling record" />
          ) : (
            <>
              <div className="metrics-grid">
                <Metric label="WICKETS" value={num(bowling.wickets, 0)} detail="Credited bowler wickets" accent />
                <Metric label="AVERAGE" value={num(bowling.average)} detail="Runs per wicket" />
                <Metric label="ECONOMY" value={num(bowling.economy)} detail="Runs per over" />
                <Metric label="MATCHES" value={num(bowling.matches, 0)} detail="Matches with bowling data" />
                <Metric label="INNINGS" value={num(bowling.innings, 0)} detail="Bowling innings" />
                <Metric label="STRIKE RATE" value={num(bowling.strike_rate)} detail="Balls per wicket" />
              </div>

              <div className="visual-grid">
                <article className="visual-panel">
                  <span className="eyebrow">BOWLING WORKLOAD</span>
                  <h4>Delivery and run record.</h4>
                  <RecordRow label="Legal balls" value={num(bowling.legal_balls, 0)} />
                  <RecordRow label="Overs" value={num(bowling.overs, 3)} />
                  <RecordRow label="Runs conceded" value={num(bowling.runs_conceded, 0)} />
                  <RecordRow label="Wickets" value={num(bowling.wickets, 0)} />

                  <div className="chart-total">
                    <span>RECORDED WICKETS</span>
                    <strong>{num(bowling.wickets, 0)}</strong>
                  </div>
                </article>

                <article className="visual-panel">
                  <span className="eyebrow">DISMISSAL BREAKDOWN</span>
                  <h4>Recorded dismissal events.</h4>

                  {dismissalEntries.length > 0 ? (
                    dismissalEntries.map(([type, value]) => (
                      <HorizontalBar
                        key={type}
                        label={type.replaceAll("_", " ").toUpperCase()}
                        value={value}
                        total={dismissalTotal}
                      />
                    ))
                  ) : (
                    <p className="explanation">
                      No dismissal breakdown is available for this record.
                    </p>
                  )}
                </article>
              </div>

              <div className="insight-strip">
                <span className="eyebrow">TCA BOWLING OBSERVATION</span>
                <p>
                  Bowling average measures runs conceded per credited wicket.
                  Economy measures runs conceded per over. Dismissal events
                  may include run-outs that are not credited to the bowler.
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === "insights" && (
        <section className="content">
          <div className="section-heading">
            <div>
              <span className="eyebrow">04 / TCA PERFORMANCE CONTEXT</span>
              <h3>Evidence before interpretation.</h3>
            </div>
            <span className="section-tag">TCA METHOD</span>
          </div>

          {!hasData ? (
            <EmptyState title="No verified insights available" />
          ) : (
            <>
              <div className="insight-grid">
                <article className="insight-card">
                  <span>01 / BATTING EVIDENCE</span>
                  <h4>
                    {batting
                      ? `${num(batting.runs, 0)} runs recorded`
                      : "No batting record"}
                  </h4>
                  <p>
                    {batting
                      ? `${num(batting.innings, 0)} innings, ${num(batting.balls_faced, 0)} balls faced and ${num(batting.dismissals, 0)} dismissals in ${currentLabel}.`
                      : `No verified batting record is currently mapped for ${currentLabel}.`}
                  </p>
                </article>

                <article className="insight-card">
                  <span>02 / BOWLING EVIDENCE</span>
                  <h4>
                    {bowling
                      ? `${num(bowling.wickets, 0)} wickets recorded`
                      : "No bowling record"}
                  </h4>
                  <p>
                    {bowling
                      ? `${num(bowling.legal_balls, 0)} legal deliveries and ${num(bowling.runs_conceded, 0)} runs conceded in ${currentLabel}.`
                      : `No verified bowling record is currently mapped for ${currentLabel}.`}
                  </p>
                </article>

                {batting && (
                  <article className="insight-card">
                    <span>03 / SCORING COMPOSITION</span>
                    <h4>
                      {boundaryShare === null
                        ? "Boundary share unavailable"
                        : `${num(boundaryShare)}% boundary runs`}
                    </h4>
                    <p>
                      {boundaryShare === null
                        ? "The available record does not support a boundary contribution calculation."
                        : `${num(boundaryRuns, 0)} of ${num(batting.runs, 0)} runs came from fours and sixes. This is a scoring-composition observation, not a quality rating.`}
                    </p>
                  </article>
                )}

                <article className="insight-card">
                  <span>04 / CONTEXT REQUIRED</span>
                  <h4>Numbers need match context.</h4>
                  <p>
                    Batting position, innings phase, opposition, venue and
                    match situation are needed for stronger tactical conclusions.
                  </p>
                </article>

                <article className="insight-card">
                  <span>05 / NEXT ANALYSIS LAYER</span>
                  <h4>From aggregates to patterns.</h4>
                  <p>
                    Ball-by-ball data can support phase-wise scoring, boundary
                    zones, bowling phases and pressure-performance analysis.
                  </p>
                </article>
              </div>

              {(battingInsights.length > 0 || bowlingInsights.length > 0) && (
                <div className="evidence-panel">
                  <span className="eyebrow">DATA-DERIVED OBSERVATIONS</span>
                  <h4>What the available numbers tell us.</h4>

                  {battingInsights.length > 0 && (
                    <div className="evidence-group">
                      <span className="evidence-label">BATTING</span>
                      {battingInsights.map((insight, index) => (
                        <p key={`bat-${index}`}>↗ {insight}</p>
                      ))}
                    </div>
                  )}

                  {bowlingInsights.length > 0 && (
                    <div className="evidence-group">
                      <span className="evidence-label">BOWLING</span>
                      {bowlingInsights.map((insight, index) => (
                        <p key={`bowl-${index}`}>↗ {insight}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="integrity">
                <span className="eyebrow">TCA DATA PRINCIPLE</span>
                <p>
                  No invented strengths, weaknesses, ratings or conclusions.
                  Deeper assessments will be published only when match-level
                  evidence supports them.
                </p>
              </div>
            </>
          )}
        </section>
      )}

      <footer className="dashboard-footer">
        <span>DATA SOURCE</span>
        <strong>
          {hasData ? `${currentLabel} AGGREGATE RECORDS` : "NO VERIFIED DATA"}
        </strong>
        <span>THE CRICKET ALCHEMIST · CRICKET, UNDERSTOOD.</span>
      </footer>

      <style jsx>{`
        .tca-dashboard {
          width: 100%;
          color: #f4e7d6;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 30px 0;
          border-top: 1px solid rgba(210, 180, 140, 0.25);
        }

        .eyebrow {
          display: block;
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 2px;
          line-height: 1.8;
          font-weight: 600;
        }

        .dashboard-header h2 {
          margin: 10px 0 6px;
          color: #f4e7d6;
          font: 400 clamp(28px, 4vw, 38px) Georgia, serif;
        }

        .dashboard-header p {
          color: #91a9c0;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .source-status {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1.2px;
          white-space: nowrap;
        }

        .status-dot,
        .format-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #8ebd9b;
          flex-shrink: 0;
        }

        .format-section {
          padding: 25px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          background: linear-gradient(
            135deg,
            rgba(20, 48, 79, 0.75),
            rgba(10, 25, 49, 0.7)
          );
          margin-bottom: 25px;
        }

        .format-heading,
        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 15px;
        }

        .format-heading h3 {
          margin-top: 7px;
          font: 400 23px Georgia, serif;
        }

        .format-count {
          color: #91a9c0;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .format-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 21px;
        }

        .format {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 43px;
          padding: 11px 17px;
          border: 1px solid rgba(195, 211, 224, 0.2);
          background: rgba(10, 25, 49, 0.5);
          color: #a9bfd1;
          font-size: 10px;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .format:hover {
          border-color: #d2b48c;
          color: #f4e7d6;
        }

        .format.active {
          color: #f4e7d6;
          border-color: #d2b48c;
          background: rgba(210, 180, 140, 0.14);
        }

        .format.all-format {
          border-color: rgba(210, 180, 140, 0.5);
        }

        .format-dot {
          background: #66798b;
        }

        .format-dot.available {
          background: #8ebd9b;
          box-shadow: 0 0 8px rgba(142, 189, 155, 0.4);
        }

        .format-caption {
          margin-top: 17px;
          color: #91a9c0;
          font-size: 9px;
          letter-spacing: 1.1px;
          line-height: 1.7;
        }

        .format-overview {
          margin: 32px 0;
        }

        .section-heading {
          margin-bottom: 23px;
        }

        .section-heading h3 {
          margin-top: 8px;
          font: 400 clamp(24px, 3vw, 30px) Georgia, serif;
        }

        .section-tag {
          padding: 8px 12px;
          border: 1px solid rgba(210, 180, 140, 0.35);
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .format-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .format-summary-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 155px;
          padding: 19px;
          text-align: left;
          border: 1px solid rgba(195, 211, 224, 0.13);
          background: rgba(10, 25, 49, 0.45);
          color: #f4e7d6;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .format-summary-card.has-record {
          border-color: rgba(210, 180, 140, 0.25);
        }

        .format-summary-card:hover {
          transform: translateY(-3px);
          border-color: #d2b48c;
          background: rgba(26, 61, 99, 0.4);
        }

        .summary-format {
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .format-summary-card strong {
          margin-top: 17px;
          font: 400 27px Georgia, serif;
          overflow-wrap: anywhere;
        }

        .format-summary-card strong small {
          color: #91a9c0;
          font: 400 10px Arial, sans-serif;
        }

        .summary-detail {
          margin-top: 6px;
          color: #91a9c0;
          font-size: 10px;
        }

        .summary-link {
          margin-top: auto;
          padding-top: 17px;
          color: #d2b48c;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .no-record .summary-detail,
        .no-record strong {
          color: #71879b;
        }

        .tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          border-bottom: 1px solid rgba(210, 180, 140, 0.25);
          margin: 35px 0 30px;
        }

        .tab {
          padding: 14px 18px;
          border: 0;
          border-bottom: 2px solid transparent;
          background: transparent;
          color: #91a9c0;
          font-size: 9px;
          letter-spacing: 1.4px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .tab:hover {
          color: #f4e7d6;
        }

        .tab.active {
          color: #d2b48c;
          border-bottom-color: #d2b48c;
        }

        .content {
          animation: reveal 0.25s ease;
        }

        @keyframes reveal {
          from {
            opacity: 0.4;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
        }

        .metric {
          min-width: 0;
          min-height: 120px;
          padding: 21px;
          border: 1px solid rgba(195, 211, 224, 0.13);
          background: linear-gradient(
            145deg,
            rgba(26, 61, 99, 0.55),
            rgba(10, 25, 49, 0.55)
          );
        }

        .metric-accent {
          border-color: rgba(210, 180, 140, 0.32);
          background: linear-gradient(
            145deg,
            rgba(85, 68, 49, 0.28),
            rgba(10, 25, 49, 0.65)
          );
        }

        .metric-label {
          color: #8fb4d0;
          font-size: 9px;
          letter-spacing: 1.3px;
        }

        .metric-value {
          display: block;
          margin-top: 14px;
          color: #f4e7d6;
          font: 400 clamp(25px, 3vw, 35px) Georgia, serif;
          overflow-wrap: anywhere;
          font-variant-numeric: tabular-nums;
        }

        .metric-detail {
          display: block;
          margin-top: 8px;
          color: #91a9c0;
          font-size: 10px;
          line-height: 1.5;
        }

        .overview-block {
          margin-bottom: 26px;
        }

        .overview-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 13px;
        }

        .mini-tag {
          padding: 6px 9px;
          border: 1px solid rgba(110, 166, 205, 0.35);
          color: #6ea6cd;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .gold-tag {
          border-color: rgba(210, 180, 140, 0.4);
          color: #d2b48c;
        }

        .overview-note,
        .insight-strip {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-top: 20px;
          padding: 20px;
          border: 1px solid rgba(210, 180, 140, 0.22);
          background: rgba(10, 25, 49, 0.4);
        }

        .note-mark {
          color: #d2b48c;
          font: 400 23px Georgia, serif;
          letter-spacing: 1px;
        }

        .overview-note p,
        .insight-strip p {
          color: #a9bfd1;
          font-size: 11px;
          line-height: 1.8;
        }

        .overview-note strong {
          color: #d2b48c;
          font-weight: 500;
        }

        .visual-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-top: 18px;
        }

        .visual-panel {
          min-width: 0;
          padding: 25px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          background: rgba(10, 25, 49, 0.4);
        }

        .visual-panel h4,
        .evidence-panel h4 {
          margin: 9px 0 8px;
          color: #f4e7d6;
          font: 400 22px Georgia, serif;
        }

        .panel-subtitle {
          color: #91a9c0;
          font-size: 10px;
          line-height: 1.7;
          margin-bottom: 22px;
        }

        .composition-bar {
          display: flex;
          width: 100%;
          height: 16px;
          overflow: hidden;
          border-radius: 20px;
          background: rgba(195, 211, 224, 0.1);
          margin: 25px 0;
        }

        .composition-segment {
          height: 100%;
          transition: width 0.4s ease;
        }

        .composition-segment.fours {
          background: #6ea6cd;
        }

        .composition-segment.sixes {
          background: #d2b48c;
        }

        .composition-segment.other {
          background: #50647b;
        }

        .legend {
          display: grid;
          gap: 15px;
        }

        .legend > div {
          display: grid;
          grid-template-columns: 9px 1fr auto;
          align-items: center;
          gap: 10px;
          color: #a9bfd1;
          font-size: 10px;
        }

        .legend strong {
          color: #f4e7d6;
          font-weight: 500;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .legend-dot.blue {
          background: #6ea6cd;
        }

        .legend-dot.gold {
          background: #d2b48c;
        }

        .legend-dot.muted {
          background: #50647b;
        }

        .chart-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding-top: 18px;
          margin-top: 20px;
          border-top: 1px solid rgba(210, 180, 140, 0.2);
          color: #91a9c0;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .chart-total strong {
          color: #d2b48c;
          font: 400 25px Georgia, serif;
        }

        .record-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid rgba(195, 211, 224, 0.1);
          color: #a9bfd1;
          font-size: 11px;
        }

        .record-row strong {
          color: #f4e7d6;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
        }

        .chart-row {
          margin: 20px 0;
        }

        .chart-label {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 9px;
          color: #c3d3e0;
          font-size: 10px;
        }

        .chart-label strong {
          color: #f4e7d6;
          font-weight: 500;
        }

        .chart-track {
          width: 100%;
          height: 8px;
          border-radius: 10px;
          overflow: hidden;
          background: rgba(195, 211, 224, 0.12);
        }

        .chart-fill {
          height: 100%;
          border-radius: 10px;
          background: linear-gradient(90deg, #6ea6cd, #d2b48c);
        }

        .explanation {
          margin-top: 22px;
          color: #91a9c0;
          font-size: 11px;
          line-height: 1.8;
        }

        .insight-strip {
          display: block;
        }

        .insight-strip p {
          margin-top: 8px;
        }

        .empty-state {
          padding: 55px 24px;
          text-align: center;
          border: 1px dashed rgba(210, 180, 140, 0.3);
          background: rgba(10, 25, 49, 0.25);
        }

        .empty-symbol {
          color: #d2b48c;
          font: 400 42px Georgia, serif;
        }

        .empty-state h3 {
          margin: 12px 0;
          color: #f4e7d6;
          font: 400 22px Georgia, serif;
        }

        .empty-state p {
          max-width: 450px;
          margin: auto;
          color: #91a9c0;
          font-size: 12px;
          line-height: 1.8;
        }

        .insight-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .insight-card {
          padding: 24px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          background: rgba(10, 25, 49, 0.4);
        }

        .insight-card > span {
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 1.4px;
        }

        .insight-card h4 {
          margin: 14px 0 10px;
          color: #f4e7d6;
          font: 400 21px/1.4 Georgia, serif;
        }

        .insight-card p,
        .integrity p,
        .evidence-group p {
          color: #a9bfd1;
          font-size: 11px;
          line-height: 1.8;
        }

        .evidence-panel {
          margin-top: 18px;
          padding: 25px;
          border: 1px solid rgba(110, 166, 205, 0.25);
          background: rgba(10, 25, 49, 0.55);
        }

        .evidence-panel h4 {
          margin-bottom: 20px;
        }

        .evidence-group {
          padding: 16px 0;
          border-top: 1px solid rgba(195, 211, 224, 0.1);
        }

        .evidence-label {
          display: block;
          margin-bottom: 10px;
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1.3px;
        }

        .evidence-group p + p {
          margin-top: 7px;
        }

        .integrity {
          margin-top: 18px;
          padding: 23px;
          border: 1px solid rgba(210, 180, 140, 0.25);
        }

        .integrity p {
          margin-top: 10px;
        }

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 35px;
          padding-top: 18px;
          border-top: 1px solid rgba(210, 180, 140, 0.2);
          color: #7f9bb5;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .dashboard-footer strong {
          color: #d2b48c;
          font-weight: 500;
        }

        @media (max-width: 850px) {
          .format-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .metrics-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .visual-grid,
          .insight-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .format-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .section-heading {
            align-items: flex-start;
          }
        }

        @media (max-width: 460px) {
          .format-section {
            padding: 18px;
          }

          .format {
            padding: 10px 12px;
            font-size: 9px;
          }

          .format-summary-grid {
            gap: 8px;
          }

          .format-summary-card {
            min-height: 140px;
            padding: 14px;
          }

          .metric {
            padding: 15px;
            min-height: 110px;
          }

          .metric-value {
            font-size: 25px;
          }

          .visual-panel {
            padding: 18px;
          }

          .tab {
            padding: 13px 10px;
            font-size: 8px;
          }

          .section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .overview-note {
            align-items: flex-start;
          }

          .dashboard-footer {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}
