"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  BattingRecord,
  BowlingRecord,
  CricketFormat,
  PlayerCareerStatistics,
} from "@/lib/statistics";

/* ============================================
   TCA PLAYER PERFORMANCE DASHBOARD
   - Career format selector (ALL / TEST / ODI / T20I / IPL)
   - Tabs: Overview, Batting, Bowling, Insights
   - Only verified records are shown.
   - Missing data is shown as "—", never as zero.
============================================ */

type Props = {
  playerName: string;
  career: PlayerCareerStatistics | null;
  roleGroup?: string;
};

type Tab = "overview" | "batting" | "bowling" | "insights";
type Selection = "ALL" | CricketFormat;

type BatView = Pick<
  BattingRecord,
  | "runs"
  | "average"
  | "strike_rate"
  | "innings"
  | "balls_faced"
  | "fours"
  | "sixes"
  | "dismissals"
  | "not_outs"
>;

type BowlView = Pick<
  BowlingRecord,
  | "wickets"
  | "average"
  | "economy"
  | "strike_rate"
  | "innings"
  | "legal_balls"
  | "overs"
  | "runs_conceded"
>;

const FORMATS: CricketFormat[] = ["TEST", "ODI", "T20I", "IPL"];

const FORMAT_LABEL: Record<CricketFormat, string> = {
  TEST: "Test",
  ODI: "ODI",
  T20I: "T20I",
  IPL: "IPL",
};

const TABS: { id: Tab; label: string; number: string }[] = [
  { id: "overview", label: "Overview", number: "01" },
  { id: "batting", label: "Batting", number: "02" },
  { id: "bowling", label: "Bowling", number: "03" },
  { id: "insights", label: "Insights", number: "04" },
];

/* ---------- formatting (missing data is never zero) ---------- */

function isNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function fmtInt(value: number | null | undefined): string {
  if (!isNumber(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function fmtDec(value: number | null | undefined, digits = 2): string {
  if (!isNumber(value)) return "—";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function boundaryShare(bat: BatView | null): number | null {
  if (!bat || bat.runs <= 0) return null;
  return Math.min(100, ((bat.fours * 4 + bat.sixes * 6) / bat.runs) * 100);
}

/* ---------- small building blocks ---------- */

function Metric({
  label,
  value,
  detail,
  tone = "gold",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "gold" | "blue" | "cream";
}) {
  return (
    <div className="pd-metric">
      <div className="pd-metric-label">{label}</div>
      <div className={`pd-metric-value ${tone}`}>{value}</div>
      {detail ? <div className="pd-metric-detail">{detail}</div> : null}
    </div>
  );
}

function RecordHeading({
  title,
  tag,
}: {
  title: string;
  tag: string;
}) {
  return (
    <div className="pd-record-heading">
      <h4>{title}</h4>
      <span className="pd-tag">{tag}</span>
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="pd-empty">
      <div className="pd-empty-icon">◇</div>
      <strong>DATA NOT AVAILABLE</strong>
      <p>{children}</p>
    </div>
  );
}

/* ---------- insights (descriptive, evidence-based) ---------- */

type Insight = { title: string; text: string };

function bestFormat(
  career: PlayerCareerStatistics,
  pick: (record: BattingRecord) => number | null
): { format: CricketFormat; value: number } | null {
  let best: { format: CricketFormat; value: number } | null = null;

  for (const format of FORMATS) {
    const record = career.formats[format]?.batting;
    if (!record) continue;

    const value = pick(record);
    if (!isNumber(value)) continue;

    if (best === null || value > best.value) {
      best = { format, value };
    }
  }

  return best;
}

function buildInsights(
  career: PlayerCareerStatistics,
  bat: BatView | null,
  bowl: BowlView | null,
  scope: string
): Insight[] {
  const items: Insight[] = [];

  if (bat) {
    if (isNumber(bat.strike_rate)) {
      items.push({
        title: "Scoring rate",
        text: `${scope}: ${fmtDec(bat.strike_rate, 1)} runs per 100 balls faced.`,
      });
    }

    if (isNumber(bat.average)) {
      items.push({
        title: "Run conversion",
        text: `${scope}: ${fmtDec(bat.average, 1)} runs per dismissal across ${fmtInt(bat.innings)} innings.`,
      });
    }

    const share = boundaryShare(bat);
    if (share !== null) {
      items.push({
        title: "Boundary dependence",
        text: `${scope}: about ${Math.round(share)}% of runs came from fours and sixes (${fmtInt(bat.fours)} fours, ${fmtInt(bat.sixes)} sixes).`,
      });
    }
  }

  if (bowl) {
    if (isNumber(bowl.economy)) {
      items.push({
        title: "Economy",
        text: `${scope}: ${fmtDec(bowl.economy, 2)} runs conceded per over across ${fmtInt(bowl.legal_balls)} legal balls.`,
      });
    }

    if (bowl.wickets > 0 && isNumber(bowl.strike_rate)) {
      items.push({
        title: "Wicket frequency",
        text: `${scope}: one wicket every ${fmtDec(bowl.strike_rate, 1)} balls (${fmtInt(bowl.wickets)} wickets).`,
      });
    }

    if (bowl.wickets === 0 && bowl.legal_balls > 0) {
      items.push({
        title: "No wickets recorded",
        text: `${scope}: ${fmtInt(bowl.legal_balls)} legal balls were bowled without a wicket in these records, so bowling average and strike rate cannot be calculated.`,
      });
    }
  }

  const battingFormatCount = FORMATS.filter(
    (format) => career.formats[format]?.batting
  ).length;

  if (battingFormatCount >= 2) {
    const runs = bestFormat(career, (r) => r.runs);
    const rate = bestFormat(career, (r) => r.strike_rate);
    const avg = bestFormat(career, (r) => r.average);

    const parts: string[] = [];
    if (runs) parts.push(`most runs in ${FORMAT_LABEL[runs.format]} (${fmtInt(runs.value)})`);
    if (rate) parts.push(`highest strike rate in ${FORMAT_LABEL[rate.format]} (${fmtDec(rate.value, 1)})`);
    if (avg) parts.push(`highest average in ${FORMAT_LABEL[avg.format]} (${fmtDec(avg.value, 1)})`);

    if (parts.length > 0) {
      items.push({
        title: "Across formats",
        text: `In the available records: ${parts.join("; ")}. Compare formats in their own context.`,
      });
    }
  }

  if (items.length === 0) {
    items.push({
      title: "Career data available",
      text: "The available records establish a career snapshot. More verified data can support deeper observations.",
    });
  }

  return items;
}

/* ============================================
   COMPONENT
============================================ */

export default function PlayerPerformanceDashboard({
  playerName,
  career,
  roleGroup = "",
}: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [selection, setSelection] = useState<Selection>("ALL");

  const available = useMemo<CricketFormat[]>(() => {
    if (!career) return [];

    return FORMATS.filter((format) => {
      const item = career.formats[format];
      return Boolean(item?.batting || item?.bowling);
    });
  }, [career]);

  const active: Selection =
    selection === "ALL" || available.includes(selection)
      ? selection
      : "ALL";

  const bat: BatView | null = !career
    ? null
    : active === "ALL"
      ? career.batting
      : career.formats[active]?.batting ?? null;

  const bowl: BowlView | null = !career
    ? null
    : active === "ALL"
      ? career.bowling
      : career.formats[active]?.bowling ?? null;

  const scopeLabel = active === "ALL" ? "All formats" : FORMAT_LABEL[active];
  const performanceTitle = `${scopeLabel} performance`;
  const sourceLabel =
    active === "ALL"
      ? "ALL FORMATS AGGREGATE RECORDS"
      : `${FORMAT_LABEL[active].toUpperCase()} RECORDS`;

  const insights = useMemo(
    () => (career ? buildInsights(career, bat, bowl, scopeLabel) : []),
    [career, bat, bowl, scopeLabel]
  );

  const share = boundaryShare(bat);
  const fourRuns = bat ? bat.fours * 4 : 0;
  const sixRuns = bat ? bat.sixes * 6 : 0;
  const totalRuns = bat ? Math.max(bat.runs, fourRuns + sixRuns) : 0;
  const otherRuns = Math.max(0, totalRuns - fourRuns - sixRuns);

  const pct = (value: number) =>
    totalRuns > 0 ? (value / totalRuns) * 100 : 0;

  /* ---------- empty state ---------- */

  if (!career || available.length === 0) {
    return (
      <div className="pd">
        <style>{styles}</style>

        <header className="pd-top">
          <div>
            <div className="pd-eyebrow">TCA PERFORMANCE INTELLIGENCE</div>
            <h2>{playerName}</h2>
            <p>{roleGroup || "Cricket Player"} · CAREER PERFORMANCE ANALYSIS</p>
          </div>

          <span className="pd-status pending">AWAITING VERIFIED DATA</span>
        </header>

        <Empty>
          Verified career statistics are not currently available for this
          player. The profile remains available while the relevant format
          datasets are being matched.
        </Empty>
      </div>
    );
  }

  /* ---------- full dashboard ---------- */

  return (
    <div className="pd">
      <style>{styles}</style>

      <header className="pd-top">
        <div>
          <div className="pd-eyebrow">
            THE CRICKET ALCHEMIST / PLAYER INTELLIGENCE
          </div>
          <h2>{playerName}</h2>
          <p>{roleGroup || "Cricket Player"} · CAREER PERFORMANCE ANALYSIS</p>
        </div>

        <span className="pd-status">
          <i className="pd-dot" />
          VERIFIED RECORDS
        </span>
      </header>

      {/* ---------- format selector ---------- */}
      <section className="pd-block" aria-label="Career format selector">
        <div className="pd-block-head">
          <div>
            <div className="pd-eyebrow">CAREER FORMAT SELECTOR</div>
            <h3>Explore every format.</h3>
          </div>
          <span className="pd-count">
            {available.length} / 4 FORMATS AVAILABLE
          </span>
        </div>

        <div className="pd-selector" role="group" aria-label="Choose format">
          <button
            type="button"
            className={active === "ALL" ? "active" : ""}
            aria-pressed={active === "ALL"}
            onClick={() => setSelection("ALL")}
          >
            ALL FORMATS
          </button>

          {FORMATS.map((format) => {
            const isAvailable = available.includes(format);

            return (
              <button
                key={format}
                type="button"
                className={active === format ? "active" : ""}
                aria-pressed={active === format}
                disabled={!isAvailable}
                onClick={() => setSelection(format)}
              >
                {format}
              </button>
            );
          })}
        </div>

        <p className="pd-caption">
          {active === "ALL"
            ? "COMBINED CAREER VIEW · AGGREGATED FROM AVAILABLE VERIFIED FORMATS"
            : `${FORMAT_LABEL[active].toUpperCase()} · VERIFIED FORMAT RECORDS`}
        </p>
      </section>

      {/* ---------- career at a glance ---------- */}
      <section className="pd-block" aria-label="Career at a glance">
        <div className="pd-block-head">
          <div>
            <div className="pd-eyebrow">CAREER AT A GLANCE</div>
            <h3>The bigger picture.</h3>
          </div>
          <span className="pd-count">{scopeLabel.toUpperCase()}</span>
        </div>

        <div className="pd-format-grid">
          {FORMATS.map((format) => {
            const record = career.formats[format];
            const battingRecord = record?.batting ?? null;
            const bowlingRecord = record?.bowling ?? null;
            const isAvailable = Boolean(battingRecord || bowlingRecord);
            const isSelected = active === format;

            return (
              <button
                key={format}
                type="button"
                className={`pd-format-card ${isSelected ? "selected" : ""}`}
                disabled={!isAvailable}
                aria-pressed={isSelected}
                onClick={() => setSelection(isSelected ? "ALL" : format)}
              >
                <span className="pd-format-name">{format}</span>

                <span className="pd-format-line">
                  {battingRecord
                    ? `${fmtInt(battingRecord.runs)} runs`
                    : "No batting record"}
                </span>

                <span className="pd-format-line">
                  {bowlingRecord
                    ? `${fmtInt(bowlingRecord.wickets)} wickets`
                    : "No bowling record"}
                </span>

                <span className="pd-format-cta">
                  {!isAvailable
                    ? "NO RECORD"
                    : isSelected
                      ? "SELECTED"
                      : "VIEW FORMAT →"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------- tabs ---------- */}
      <nav className="pd-tabs" aria-label="Player intelligence sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "active" : ""}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            <span>{item.number}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* ---------- OVERVIEW ---------- */}
      {tab === "overview" && (
        <section className="pd-panel" key="overview">
          <div className="pd-panel-head">
            <div>
              <div className="pd-eyebrow">01 / PERFORMANCE OVERVIEW</div>
              <h3>{performanceTitle}</h3>
            </div>
            <span className="pd-tag">{scopeLabel.toUpperCase()}</span>
          </div>

          <RecordHeading title="Batting record" tag="BAT" />
          {bat ? (
            <div className="pd-grid four">
              <Metric label="RUNS" value={fmtInt(bat.runs)} detail="Total career runs" />
              <Metric label="AVERAGE" value={fmtDec(bat.average)} detail="Runs per dismissal" tone="blue" />
              <Metric label="STRIKE RATE" value={fmtDec(bat.strike_rate)} detail="Runs per 100 balls" />
              <Metric
                label="INNINGS"
                value={fmtInt(bat.innings)}
                detail={`${fmtInt(bat.not_outs)} not outs`}
                tone="blue"
              />
            </div>
          ) : (
            <Empty>No batting record in this selection.</Empty>
          )}

          <RecordHeading title="Bowling record" tag="BOWL" />
          {bowl ? (
            <div className="pd-grid four">
              <Metric label="WICKETS" value={fmtInt(bowl.wickets)} detail="Credited bowler wickets" />
              <Metric label="AVERAGE" value={fmtDec(bowl.average)} detail="Runs per wicket" tone="blue" />
              <Metric label="ECONOMY" value={fmtDec(bowl.economy)} detail="Runs per over" />
              <Metric label="STRIKE RATE" value={fmtDec(bowl.strike_rate)} detail="Balls per wicket" tone="blue" />
            </div>
          ) : (
            <Empty>No bowling record in this selection.</Empty>
          )}

          <div className="pd-note">
            <span>TCA</span>
            <p>
              This overview uses verified aggregate records for{" "}
              {scopeLabel.toUpperCase()}. Batting and bowling statistics are
              displayed independently when available. A dash (—) means the
              value cannot be calculated from the data.
            </p>
          </div>
        </section>
      )}

      {/* ---------- BATTING ---------- */}
      {tab === "batting" && (
        <section className="pd-panel" key="batting">
          <div className="pd-panel-head">
            <div>
              <div className="pd-eyebrow">02 / BATTING INTELLIGENCE</div>
              <h3>{performanceTitle}</h3>
            </div>
            <span className="pd-tag">{scopeLabel.toUpperCase()}</span>
          </div>

          {bat ? (
            <>
              <div className="pd-grid three">
                <Metric label="RUNS" value={fmtInt(bat.runs)} detail="Total runs scored" />
                <Metric label="AVERAGE" value={fmtDec(bat.average)} detail="Runs per dismissal" tone="blue" />
                <Metric label="STRIKE RATE" value={fmtDec(bat.strike_rate)} detail="Runs per 100 balls" />
                <Metric label="INNINGS" value={fmtInt(bat.innings)} detail="Innings batted" tone="blue" />
                <Metric label="BALLS FACED" value={fmtInt(bat.balls_faced)} detail="Legal balls faced" />
                <Metric label="DISMISSALS" value={fmtInt(bat.dismissals)} detail={`${fmtInt(bat.not_outs)} not outs`} tone="blue" />
                <Metric label="FOURS" value={fmtInt(bat.fours)} detail="Boundary fours" />
                <Metric label="SIXES" value={fmtInt(bat.sixes)} detail="Maximums" tone="blue" />
                <Metric
                  label="RUNS PER INNINGS"
                  value={bat.innings > 0 ? fmtDec(bat.runs / bat.innings) : "—"}
                  detail="Total runs ÷ innings"
                  tone="cream"
                />
              </div>

              <div className="pd-compose">
                <div className="pd-compose-head">
                  <span>WHERE THE RUNS COME FROM</span>
                  <strong>
                    {share === null ? "—" : `${Math.round(share)}% from boundaries`}
                  </strong>
                </div>

                <div className="pd-compose-bar" role="img" aria-label="Runs from fours, sixes and other">
                  <div className="four" style={{ width: `${pct(fourRuns)}%` }} />
                  <div className="six" style={{ width: `${pct(sixRuns)}%` }} />
                  <div className="other" style={{ width: `${pct(otherRuns)}%` }} />
                </div>

                <ul className="pd-legend">
                  <li><i className="four" /> Fours <strong>{fmtInt(fourRuns)}</strong></li>
                  <li><i className="six" /> Sixes <strong>{fmtInt(sixRuns)}</strong></li>
                  <li><i className="other" /> Running &amp; other <strong>{fmtInt(otherRuns)}</strong></li>
                </ul>
              </div>
            </>
          ) : (
            <Empty>Verified batting records are not available in this selection.</Empty>
          )}
        </section>
      )}

      {/* ---------- BOWLING ---------- */}
      {tab === "bowling" && (
        <section className="pd-panel" key="bowling">
          <div className="pd-panel-head">
            <div>
              <div className="pd-eyebrow">03 / BOWLING INTELLIGENCE</div>
              <h3>{performanceTitle}</h3>
            </div>
            <span className="pd-tag">{scopeLabel.toUpperCase()}</span>
          </div>

          {bowl ? (
            <div className="pd-grid three">
              <Metric label="WICKETS" value={fmtInt(bowl.wickets)} detail="Credited bowler wickets" />
              <Metric label="AVERAGE" value={fmtDec(bowl.average)} detail="Runs per wicket" tone="blue" />
              <Metric label="ECONOMY" value={fmtDec(bowl.economy)} detail="Runs per over" />
              <Metric label="STRIKE RATE" value={fmtDec(bowl.strike_rate)} detail="Balls per wicket" tone="blue" />
              <Metric label="LEGAL BALLS" value={fmtInt(bowl.legal_balls)} detail="Deliveries bowled" />
              <Metric label="OVERS" value={fmtDec(bowl.overs, 1)} detail="Decimal overs (balls ÷ 6)" tone="blue" />
              <Metric label="RUNS CONCEDED" value={fmtInt(bowl.runs_conceded)} detail="Off the bat and extras" />
              <Metric label="INNINGS" value={fmtInt(bowl.innings)} detail="Innings bowled" tone="blue" />
            </div>
          ) : (
            <Empty>Verified bowling records are not available in this selection.</Empty>
          )}
        </section>
      )}

      {/* ---------- INSIGHTS ---------- */}
      {tab === "insights" && (
        <section className="pd-panel" key="insights">
          <div className="pd-panel-head">
            <div>
              <div className="pd-eyebrow">04 / THE TCA EDGE</div>
              <h3>Numbers into understanding.</h3>
            </div>
            <span className="pd-tag">{scopeLabel.toUpperCase()}</span>
          </div>

          <p className="pd-lead">
            Observations are generated only from the verified records for this
            selection. They describe the numbers; they are not tactical
            conclusions or judgements of technique.
          </p>

          <div className="pd-insights">
            {insights.map((insight, index) => (
              <article key={`${insight.title}-${index}`} className="pd-insight">
                <span>INSIGHT {String(index + 1).padStart(2, "0")}</span>
                <h5>{insight.title}</h5>
                <p>{insight.text}</p>
              </article>
            ))}
          </div>

          <RecordHeading title="Evidence coverage" tag="TRANSPARENCY" />
          <div className="pd-coverage">
            {FORMATS.map((format) => {
              const item = career.formats[format];
              const hasBat = Boolean(item?.batting);
              const hasBowl = Boolean(item?.bowling);

              return (
                <div key={format} className="pd-coverage-row">
                  <strong>{FORMAT_LABEL[format]}</strong>
                  <span className={hasBat ? "yes" : ""}>
                    {hasBat ? "●" : "○"} Batting
                  </span>
                  <span className={hasBowl ? "yes" : ""}>
                    {hasBowl ? "●" : "○"} Bowling
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pd-standard">
            <div>
              <strong>Evidence First</strong>
              <p>Every displayed metric comes from available records.</p>
            </div>
            <div>
              <strong>Context Matters</strong>
              <p>Format, role and match situation shape every number.</p>
            </div>
            <div>
              <strong>Growth Over Labels</strong>
              <p>Statistics describe performance; they do not define a player.</p>
            </div>
          </div>
        </section>
      )}

      <footer className="pd-footer">
        <div>
          <span>DATA SOURCE</span>
          <strong>{sourceLabel}</strong>
        </div>
        <p>THE CRICKET ALCHEMIST · CRICKET, UNDERSTOOD.</p>
      </footer>
    </div>
  );
}

/* ============================================
   STYLES (scoped under .pd, unique pd- prefix)
============================================ */

const styles = `
.pd {
  width: 100%;
  min-width: 0;
  padding: 28px;
  color: #F4E7D6;
  font-family: inherit;
  border: 1px solid rgba(195,211,224,.13);
  border-radius: 22px;
  background:
    radial-gradient(ellipse at 90% 0%, rgba(210,180,140,.10), transparent 36%),
    radial-gradient(ellipse at 0% 100%, rgba(110,166,205,.08), transparent 40%),
    linear-gradient(145deg, #0D203A 0%, #0A1931 55%, #081629 100%);
  box-shadow: 0 18px 55px rgba(0,0,0,.25);
  overflow: hidden;
}

.pd *, .pd *::before, .pd *::after { box-sizing: border-box; }
.pd button { font-family: inherit; }
.pd button:focus-visible { outline: 2px solid #D2B48C; outline-offset: 3px; }

/* header */
.pd .pd-top {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 20px;
  padding-bottom: 24px; border-bottom: 1px solid rgba(195,211,224,.13);
}
.pd .pd-eyebrow {
  color: #D2B48C; font-size: 9px; font-weight: 800; letter-spacing: 2px;
  line-height: 1.6; margin-bottom: 8px;
}
.pd .pd-top h2 {
  margin: 0; color: #F0D6B5; font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(30px, 4vw, 42px); font-weight: 600; line-height: 1.1; letter-spacing: -.8px;
}
.pd .pd-top p { margin: 10px 0 0; color: #91A5B9; font-size: 11px; letter-spacing: 1.2px; }
.pd .pd-status {
  flex-shrink: 0; display: inline-flex; align-items: center; gap: 8px;
  padding: 9px 14px; border-radius: 30px; color: #8DC9A5;
  border: 1px solid rgba(141,201,165,.38); background: rgba(141,201,165,.06);
  font-size: 8px; font-weight: 800; letter-spacing: 1.2px;
}
.pd .pd-status.pending { color: #D2B48C; border-color: rgba(210,180,140,.4); background: rgba(210,180,140,.06); }
.pd .pd-dot { width: 7px; height: 7px; border-radius: 50%; background: #8DC9A5; box-shadow: 0 0 10px rgba(141,201,165,.7); }

/* blocks */
.pd .pd-block { margin-top: 22px; }
.pd .pd-block-head, .pd .pd-panel-head {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; margin-bottom: 16px;
}
.pd .pd-block-head h3, .pd .pd-panel-head h3 {
  margin: 0; color: #F0D6B5; font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(22px, 3vw, 29px); font-weight: 600; letter-spacing: -.4px; line-height: 1.2;
}
.pd .pd-count, .pd .pd-tag {
  color: #91A5B9; font-size: 8px; font-weight: 800; letter-spacing: 1.3px; text-align: right;
}
.pd .pd-tag {
  padding: 6px 10px; border: 1px solid rgba(210,180,140,.35); border-radius: 6px; color: #D2B48C;
}
.pd .pd-caption { margin: 14px 0 0; color: #91A5B9; font-size: 9px; letter-spacing: 1.2px; }

/* selector + tabs */
.pd .pd-selector, .pd .pd-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.pd .pd-tabs { margin: 26px 0 18px; overflow-x: auto; flex-wrap: nowrap; padding-bottom: 4px; }

.pd .pd-selector button, .pd .pd-tabs button {
  flex-shrink: 0; cursor: pointer; padding: 11px 16px; border-radius: 9px;
  color: #91A5B9; background: rgba(255,255,255,.025);
  border: 1px solid rgba(210,180,140,.27);
  font-size: 10px; font-weight: 800; letter-spacing: .8px;
  transition: background .2s ease, color .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.pd .pd-tabs button span { color: #D2B48C; font-size: 8px; margin-right: 8px; }
.pd .pd-selector button:hover:not(:disabled), .pd .pd-tabs button:hover {
  border-color: #D2B48C; color: #F4E7D6; box-shadow: 0 0 14px rgba(210,180,140,.1);
}
.pd .pd-selector button.active, .pd .pd-tabs button.active {
  background: #D2B48C; border-color: #D2B48C; color: #071326; box-shadow: 0 4px 16px rgba(210,180,140,.2);
}
.pd .pd-tabs button.active span { color: #071326; }
.pd .pd-selector button:disabled { opacity: .4; cursor: not-allowed; }

/* format cards */
.pd .pd-format-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.pd .pd-format-card {
  position: relative; overflow: hidden; min-width: 0; text-align: left; cursor: pointer;
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  padding: 18px; border-radius: 14px; color: #F4E7D6;
  border: 1px solid rgba(195,211,224,.13);
  background: linear-gradient(145deg, #142F50 0%, #102744 60%, #0A1931 100%);
  transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
}
.pd .pd-format-card::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #D2B48C, #DCAD79 48%, #6EA6CD);
}
.pd .pd-format-card:hover:not(:disabled) {
  transform: translateY(-3px); border-color: rgba(210,180,140,.6); box-shadow: 0 12px 28px rgba(0,0,0,.25);
}
.pd .pd-format-card.selected { border-color: #D2B48C; box-shadow: 0 0 0 1px rgba(210,180,140,.35), 0 12px 28px rgba(0,0,0,.25); }
.pd .pd-format-card:disabled { opacity: .45; cursor: not-allowed; }
.pd .pd-format-name { color: #F0D6B5; font-family: Georgia, "Times New Roman", serif; font-size: 22px; font-weight: 700; }
.pd .pd-format-line { color: #B3CFE5; font-size: 12px; font-variant-numeric: tabular-nums; }
.pd .pd-format-cta { margin-top: 6px; color: #D2B48C; font-size: 8px; font-weight: 800; letter-spacing: 1.3px; }

/* panels */
.pd .pd-panel {
  padding: 22px; border-radius: 16px; border: 1px solid rgba(195,211,224,.13);
  background: linear-gradient(145deg, rgba(16,39,68,.96), rgba(8,25,46,.96));
  box-shadow: 0 8px 25px rgba(0,0,0,.14);
  animation: pdFade .3s ease;
}
@keyframes pdFade { from { opacity: .3; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

.pd .pd-record-heading {
  display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 24px 0 14px;
}
.pd .pd-record-heading:first-of-type { margin-top: 6px; }
.pd .pd-record-heading h4 {
  margin: 0; color: #F4E7D6; font-family: Georgia, "Times New Roman", serif; font-size: 17px; font-weight: 600;
}

/* metric cards: label -> value -> detail, always stacked */
.pd .pd-grid { display: grid; gap: 12px; }
.pd .pd-grid.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.pd .pd-grid.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.pd .pd-metric {
  position: relative; overflow: hidden; isolation: isolate;
  display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start;
  min-width: 0; min-height: 124px; padding: 19px;
  border-radius: 15px; border: 1px solid rgba(195,211,224,.13);
  background: linear-gradient(145deg, #142F50 0%, #102744 58%, #0A1931 100%);
  box-shadow: 0 8px 22px rgba(0,0,0,.12);
  transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
}
.pd .pd-metric::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #D2B48C 0%, #DCAD79 48%, #6EA6CD 100%);
}
.pd .pd-metric:hover {
  transform: translateY(-3px); border-color: rgba(210,180,140,.55);
  box-shadow: 0 10px 28px rgba(0,0,0,.22), 0 0 18px rgba(110,166,205,.08);
}
.pd .pd-metric .pd-metric-label {
  display: block; width: 100%; margin: 0; color: #91A5B9;
  font-size: 9px; font-weight: 800; letter-spacing: 1.5px; line-height: 1.5; text-transform: uppercase;
}
.pd .pd-metric .pd-metric-value {
  display: block; width: 100%; margin: 12px 0 0; color: #F0D6B5;
  font-family: Georgia, "Times New Roman", serif; font-size: clamp(25px, 3vw, 33px);
  font-weight: 700; line-height: 1.15; letter-spacing: -.5px;
  overflow-wrap: anywhere; font-variant-numeric: tabular-nums;
}
.pd .pd-metric .pd-metric-value.blue { color: #6EA6CD; }
.pd .pd-metric .pd-metric-value.cream { color: #F4E7D6; }
.pd .pd-metric .pd-metric-detail {
  display: block; width: 100%; margin: 8px 0 0; color: #91A5B9;
  font-size: 10px; line-height: 1.6; overflow-wrap: anywhere;
}

/* notes */
.pd .pd-note {
  margin-top: 22px; padding: 16px 18px; border-radius: 13px;
  border: 1px solid rgba(110,166,205,.3); background: rgba(110,166,205,.06);
  display: flex; gap: 16px; align-items: flex-start;
}
.pd .pd-note > span {
  color: #D2B48C; font-family: Georgia, serif; font-size: 20px; letter-spacing: -1px; flex-shrink: 0;
}
.pd .pd-note p { margin: 0; color: #91A5B9; font-size: 11px; line-height: 1.8; }

/* boundary composition */
.pd .pd-compose { margin-top: 22px; padding: 18px; border-radius: 14px; border: 1px solid rgba(195,211,224,.13); background: rgba(255,255,255,.02); }
.pd .pd-compose-head { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; color: #91A5B9; font-size: 9px; letter-spacing: 1.4px; font-weight: 800; }
.pd .pd-compose-head strong { color: #F0D6B5; }
.pd .pd-compose-bar { display: flex; height: 11px; border-radius: 20px; overflow: hidden; background: rgba(195,211,224,.1); }
.pd .pd-compose-bar div { height: 100%; transition: width .5s ease; }
.pd .four { background: #D2B48C; }
.pd .six { background: #6EA6CD; }
.pd .other { background: #415F7C; }
.pd .pd-legend { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px 22px; }
.pd .pd-legend li { display: flex; align-items: center; gap: 7px; color: #B3CFE5; font-size: 11px; }
.pd .pd-legend i { width: 8px; height: 8px; border-radius: 50%; }
.pd .pd-legend strong { color: #F4E7D6; font-variant-numeric: tabular-nums; }

/* insights */
.pd .pd-lead { margin: 0 0 18px; max-width: 720px; color: #91A5B9; font-size: 12px; line-height: 1.85; }
.pd .pd-insights { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.pd .pd-insight {
  min-width: 0; padding: 19px; border-radius: 15px; border: 1px solid rgba(195,211,224,.13);
  background: linear-gradient(145deg, rgba(20,47,80,.85), rgba(8,25,46,.92));
  transition: border-color .22s ease, transform .22s ease;
}
.pd .pd-insight:hover { border-color: rgba(210,180,140,.5); transform: translateY(-2px); }
.pd .pd-insight span { color: #D2B48C; font-size: 8px; font-weight: 800; letter-spacing: 1.5px; }
.pd .pd-insight h5 { margin: 11px 0 8px; color: #F4E7D6; font-family: Georgia, serif; font-size: 16px; font-weight: 600; }
.pd .pd-insight p { margin: 0; color: #91A5B9; font-size: 11px; line-height: 1.8; }

.pd .pd-coverage { display: flex; flex-direction: column; }
.pd .pd-coverage-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; padding: 13px 0; border-bottom: 1px solid rgba(195,211,224,.13); color: #91A5B9; font-size: 11px; }
.pd .pd-coverage-row:last-child { border-bottom: 0; }
.pd .pd-coverage-row strong { color: #F0D6B5; }
.pd .pd-coverage-row .yes { color: #8DC9A5; }

.pd .pd-standard { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 20px; }
.pd .pd-standard > div { padding: 15px; border-radius: 12px; border: 1px solid rgba(195,211,224,.13); background: rgba(7,19,38,.4); }
.pd .pd-standard strong { color: #F0D6B5; font-family: Georgia, serif; font-size: 13px; font-weight: 600; }
.pd .pd-standard p { margin: 7px 0 0; color: #91A5B9; font-size: 10px; line-height: 1.7; }

/* empty */
.pd .pd-empty {
  min-height: 150px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;
  padding: 24px; border-radius: 14px; border: 1px dashed rgba(210,180,140,.35); background: rgba(255,255,255,.02);
}
.pd .pd-empty-icon { color: #D2B48C; font-size: 26px; margin-bottom: 8px; }
.pd .pd-empty strong { color: #F0D6B5; font-size: 9px; letter-spacing: 1.6px; }
.pd .pd-empty p { max-width: 430px; margin: 8px 0 0; color: #91A5B9; font-size: 11px; line-height: 1.8; }

/* footer */
.pd .pd-footer {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; flex-wrap: wrap;
  margin-top: 26px; padding-top: 18px; border-top: 1px solid rgba(195,211,224,.13);
}
.pd .pd-footer span { display: block; color: #91A5B9; font-size: 8px; letter-spacing: 1.4px; }
.pd .pd-footer strong { display: block; margin-top: 5px; color: #D2B48C; font-size: 10px; letter-spacing: 1.4px; }
.pd .pd-footer p { margin: 0; color: #91A5B9; font-size: 8px; letter-spacing: 1.3px; }

/* tablet */
@media (max-width: 980px) {
  .pd .pd-grid.three, .pd .pd-grid.four { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pd .pd-format-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

/* mobile */
@media (max-width: 620px) {
  .pd { padding: 16px; border-radius: 17px; }
  .pd .pd-top { flex-direction: column; gap: 14px; }
  .pd .pd-block-head, .pd .pd-panel-head { flex-direction: column; align-items: flex-start; }
  .pd .pd-count, .pd .pd-tag { text-align: left; }
  .pd .pd-grid.three, .pd .pd-grid.four { grid-template-columns: minmax(0, 1fr); }
  .pd .pd-insights, .pd .pd-standard { grid-template-columns: minmax(0, 1fr); }
  .pd .pd-panel { padding: 16px; }
  .pd .pd-metric { min-height: 108px; padding: 16px; }
  .pd .pd-coverage-row { font-size: 10px; }
}

@media (max-width: 380px) {
  .pd .pd-format-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (prefers-reduced-motion: reduce) {
  .pd *, .pd *::before, .pd *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .pd .pd-metric:hover, .pd .pd-format-card:hover, .pd .pd-insight:hover { transform: none; }
}
`;
