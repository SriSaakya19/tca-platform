
"use client";

import type { CricketFormat, ResolvedPlayerCareer } from "@/lib/statistics";

type GrowthDimension = "strengths" | "opportunities" | "pattern" | "focus";
type FormatValue = "ALL" | CricketFormat;

type Props = {
  career: ResolvedPlayerCareer | null;
  format: FormatValue;
  selectedDimension: GrowthDimension;
  onSelectDimension: (value: GrowthDimension) => void;
};

const FORMATS: { value: CricketFormat; label: string }[] = [
  { value: "TEST", label: "Test" },
  { value: "ODI", label: "ODI" },
  { value: "T20I", label: "T20I" },
  { value: "IPL", label: "IPL" },
];

const DIMENSIONS: {
  id: GrowthDimension;
  number: string;
  title: string;
  eyebrow: string;
  symbol: string;
  summary: string;
}[] = [
  {
    id: "strengths",
    number: "01",
    title: "Your Strengths",
    eyebrow: "WHAT IS WORKING",
    symbol: "⭐",
    summary: "Positive patterns derived from recorded performances.",
  },
  {
    id: "opportunities",
    number: "02",
    title: "Opportunities",
    eyebrow: "WHERE TO INVESTIGATE",
    symbol: "🎯",
    summary: "Constructive growth edges supported by measurable differences.",
  },
  {
    id: "pattern",
    number: "03",
    title: "Game Pattern",
    eyebrow: "HOW THE RECORD CHANGES",
    symbol: "📊",
    summary: "Compare batting and bowling rates across available formats.",
  },
  {
    id: "focus",
    number: "04",
    title: "Your Next Focus",
    eyebrow: "ONE PRIORITY",
    symbol: "🔥",
    summary: "One measurable area to monitor in upcoming matches.",
  },
];

function valid(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function fmt(value: number | null | undefined, digits = 2): string {
  if (!valid(value)) return "—";

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

function getFormatLabel(format: FormatValue): string {
  if (format === "ALL") return "All Formats";
  return FORMATS.find((item) => item.value === format)?.label ?? format;
}

function getConfidence(innings: number | undefined): {
  label: string;
  low: boolean;
} {
  const sample = valid(innings) ? innings : 0;

  if (sample < 5) {
    return { label: "Limited sample · Low confidence", low: true };
  }

  if (sample < 10) {
    return { label: "Developing sample · Interpret carefully", low: true };
  }

  return { label: "Larger recorded sample", low: false };
}

export default function GrowthIntelligence({
  career,
  format,
  selectedDimension,
  onSelectDimension,
}: Props) {
  if (!career) {
    return (
      <section className="gi-empty">
        <span>✦</span>
        <h3>Your analysis starts here.</h3>
        <p>Load a player to discover evidence-backed performance patterns.</p>
      </section>
    );
  }

  const records = FORMATS.map(({ value, label }) => ({
    format: value,
    label,
    batting: career.formats[value]?.batting,
    bowling: career.formats[value]?.bowling,
  }));

  const availableRecords = records.filter(
    (record) => record.batting || record.bowling
  );

  const scopedRecords =
    format === "ALL"
      ? availableRecords
      : availableRecords.filter((record) => record.format === format);

  // Cross-format records are retained for the comparison charts.
  const battingValues = availableRecords
    .filter((record) => valid(record.batting?.strike_rate))
    .map((record) => ({
      label: record.label,
      format: record.format,
      value: record.batting!.strike_rate!,
      innings: record.batting?.innings,
    }));

  const bowlingValues = availableRecords
    .filter((record) => valid(record.bowling?.economy))
    .map((record) => ({
      label: record.label,
      format: record.format,
      value: record.bowling!.economy!,
      innings: record.bowling?.innings,
    }));

  // The selected format controls the Pros and the sample-confidence tag.
  const scopedBattingValues = scopedRecords
    .filter((record) => valid(record.batting?.strike_rate))
    .map((record) => ({
      label: record.label,
      format: record.format,
      value: record.batting!.strike_rate!,
      innings: record.batting?.innings,
    }));

  const scopedBowlingValues = scopedRecords
    .filter((record) => valid(record.bowling?.economy))
    .map((record) => ({
      label: record.label,
      format: record.format,
      value: record.bowling!.economy!,
      innings: record.bowling?.innings,
    }));

  const bestScopedBatting = [...scopedBattingValues].sort(
    (a, b) => b.value - a.value
  )[0];

  const bestScopedBowling = [...scopedBowlingValues].sort(
    (a, b) => a.value - b.value
  )[0];

  const highestEconomy = [...bowlingValues].sort(
    (a, b) => b.value - a.value
  )[0];

  const lowestEconomy = [...bowlingValues].sort(
    (a, b) => a.value - b.value
  )[0];

  const testRecord = records.find((record) => record.format === "TEST");
  const t20iRecord = records.find((record) => record.format === "T20I");

  const testAverage = testRecord?.batting?.average;
  const t20iAverage = t20iRecord?.batting?.average;

  const hasAverageComparison =
    valid(testAverage) && valid(t20iAverage);

  const averageDifference = hasAverageComparison
    ? Math.abs(testAverage - t20iAverage)
    : null;

  const coverageCount = availableRecords.filter(
    (record) => record.batting || record.bowling
  ).length;

  const selectedBatting =
    format === "ALL" ? career.batting : career.formats[format]?.batting;

  const selectedBowling =
    format === "ALL" ? career.bowling : career.formats[format]?.bowling;

  const selectedLabel = getFormatLabel(format);

  const selectedCard =
    DIMENSIONS.find((item) => item.id === selectedDimension) ??
    DIMENSIONS[0];

  const selectedBattingConfidence = getConfidence(
    selectedBatting?.innings
  );

  const selectedBowlingConfidence = getConfidence(
    selectedBowling?.innings
  );

  const activeSampleConfidence =
    selectedBowling && selectedBatting
      ? selectedBowlingConfidence.low || selectedBattingConfidence.low
      : selectedBowling
        ? selectedBowlingConfidence.low
        : selectedBattingConfidence.low;

  const battingFocus =
    selectedBatting && valid(selectedBatting.strike_rate);

  const bowlingFocus =
    selectedBowling && valid(selectedBowling.economy);

  const focusText =
    bowlingFocus && !selectedBowlingConfidence.low
      ? `Monitor ${selectedLabel} bowling economy over the next five matches. The current recorded baseline is ${fmt(selectedBowling.economy)} runs per over.`
      : battingFocus && !selectedBattingConfidence.low
        ? `Track ${selectedLabel} batting strike rate over the next five matches. The current recorded baseline is ${fmt(selectedBatting.strike_rate)}.`
        : "Build a larger format-specific sample before setting a meaningful performance target.";

  const battingBarMax = Math.max(
    1,
    ...battingValues.map((item) => item.value)
  );

  const bowlingBarMax = Math.max(
    1,
    ...bowlingValues.map((item) => item.value)
  );

  const formatCoverageText =
    coverageCount === 4
      ? "Recorded batting or bowling activity is available in all four formats."
      : `Recorded batting or bowling activity is available in ${coverageCount} of 4 formats.`;

  function getSummary(): string {
    if (selectedDimension === "strengths") {
      if (bestScopedBatting) {
        return `${bestScopedBatting.label} batting strike rate: ${fmt(bestScopedBatting.value)}. This is the selected view's recorded scoring tempo.`;
      }
      return "Positive patterns will appear when comparable records are available.";
    }

    if (selectedDimension === "opportunities") {
      if (hasAverageComparison || highestEconomy) {
        return "These are measurable differences to investigate in context, not automatic performance weaknesses.";
      }
      return "More comparable format records are needed to identify reliable growth edges.";
    }

    if (selectedDimension === "pattern") {
      return "Compare recorded batting strike rate and bowling economy across the available formats.";
    }

    return "Choose one measurable area and monitor it consistently over the next five matches.";
  }

  return (
    <div className="gi-root">
      <div className="gi-card-grid">
        {DIMENSIONS.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onSelectDimension(item.id)}
            aria-pressed={selectedDimension === item.id}
            className={`gi-card ${item.id} ${
              selectedDimension === item.id ? "active" : ""
            }`}
          >
            <span className="gi-card-top">
              <span>{item.number} / TCA PG</span>
              <span>{item.symbol}</span>
            </span>
            <span className="gi-card-eyebrow">{item.eyebrow}</span>
            <strong>{item.title}</strong>
            <span className="gi-card-description">{item.summary}</span>
            <span className="gi-card-action">
              {selectedDimension === item.id ? "SELECTED ↗" : "EXPLORE ↗"}
            </span>
          </button>
        ))}
      </div>

      <section
        className="gi-detail"
        aria-live="polite"
        key={`${selectedDimension}-${format}`}
      >
        <div className="gi-detail-heading">
          <span className="gi-eyebrow">
            {selectedCard.number} / {selectedCard.eyebrow}
          </span>
          <h3>{selectedCard.title}</h3>
          <p className="gi-summary">{getSummary()}</p>
        </div>

        <div className="gi-evidence">
          <span className="gi-section-label">EVIDENCE IN THIS VIEW</span>
          <div className="gi-chips">
            <span className="gi-chip">Format: {selectedLabel}</span>
            {selectedBatting && valid(selectedBatting.strike_rate) && (
              <span className="gi-chip">
                {selectedLabel} batting SR: {fmt(selectedBatting.strike_rate)}
              </span>
            )}
            {selectedBowling && valid(selectedBowling.economy) && (
              <span className="gi-chip">
                {selectedLabel} bowling economy: {fmt(selectedBowling.economy)}
              </span>
            )}
            {activeSampleConfidence && (
              <span className="gi-chip gi-confidence">
                {format === "ALL"
                  ? "Format-wide sample sizes vary"
                  : selectedBowling && selectedBowlingConfidence.low
                    ? selectedBowlingConfidence.label
                    : selectedBattingConfidence.label}
              </span>
            )}
          </div>
        </div>

        {selectedDimension === "strengths" && (
          <div className="gi-columns">
            <article className="gi-insight gi-positive">
              <span className="gi-section-label">⭐ POSITIVE EVIDENCE 01</span>
              <h4>
                {bestScopedBatting &&
                (bestScopedBatting.format === "T20I" ||
                  bestScopedBatting.format === "IPL")
                  ? "White-ball scoring tempo"
                  : "Recorded batting tempo"}
              </h4>
              {bestScopedBatting ? (
                <>
                  <strong className="gi-big-number">
                    {fmt(bestScopedBatting.value)}
                  </strong>
                  <p>
                    {bestScopedBatting.label} batting strike rate, based on{" "}
                    {fmt(bestScopedBatting.innings, 0)} recorded innings.
                  </p>
                  <p className="gi-why">
                    <b>Why it matters:</b> Strike rate describes the pace of
                    scoring in this format. Match situation, batting role and
                    sample size are still important context.
                  </p>
                </>
              ) : (
                <p>
                  No batting strike-rate record is available for this view.
                </p>
              )}
            </article>

            <article className="gi-insight gi-positive">
              <span className="gi-section-label">⭐ POSITIVE EVIDENCE 02</span>
              <h4>Multi-format contribution</h4>
              <strong className="gi-big-number">
                {coverageCount} / 4
              </strong>
              <p>{formatCoverageText}</p>
              <p className="gi-why">
                <b>Why it matters:</b> Recorded activity across formats gives
                analysts more than one competition context to examine. It
                does not by itself measure consistency or impact.
              </p>
              {bestScopedBowling && (
                <div className="gi-mini-metric">
                  <span>Lowest economy in this view</span>
                  <strong>
                    {fmt(bestScopedBowling.value)} · {bestScopedBowling.label}
                  </strong>
                </div>
              )}
            </article>
          </div>
        )}

        {selectedDimension === "opportunities" && (
          <div className="gi-columns">
            <article className="gi-insight gi-opportunity">
              <span className="gi-section-label">🎯 GROWTH EDGE 01</span>
              <h4>Red-ball conversion comparison</h4>
              {hasAverageComparison && averageDifference !== null ? (
                <>
                  <strong className="gi-big-number">
                    {fmt(averageDifference)}
                  </strong>
                  <p>
                    Test average {fmt(testAverage)} compared with T20I average{" "}
                    {fmt(t20iAverage)}. The recorded difference is{" "}
                    {fmt(averageDifference)} runs.
                  </p>
                  <p className="gi-why">
                    <b>What to investigate:</b> Examine innings context,
                    dismissals, batting position and the size of each sample
                    before drawing conclusions about conversion.
                  </p>
                  <span className="gi-inline-tag">
                    Cross-format comparison
                  </span>
                </>
              ) : (
                <p>
                  Test and T20I batting averages are not both available, so a
                  reliable red-ball comparison cannot be calculated.
                </p>
              )}
            </article>

            <article className="gi-insight gi-opportunity">
              <span className="gi-section-label">🎯 GROWTH EDGE 02</span>
              <h4>Bowling economy context</h4>
              {highestEconomy ? (
                <>
                  <strong className="gi-big-number">
                    {fmt(highestEconomy.value)}
                  </strong>
                  <p>
                    Highest recorded economy among the available formats:
                    {" "}{highestEconomy.label}, based on{" "}
                    {fmt(highestEconomy.innings, 0)} bowling innings.
                  </p>
                  <p className="gi-why">
                    <b>What to investigate:</b> Review bowling role, overs,
                    match phase, opposition and conditions. Economy alone
                    cannot establish a control or execution issue.
                  </p>
                  <span className="gi-inline-tag">
                    {getConfidence(highestEconomy.innings).label}
                  </span>
                </>
              ) : (
                <p>
                  No comparable bowling-economy records are available to
                  identify an investigation area.
                </p>
              )}
            </article>
          </div>
        )}

        {selectedDimension === "pattern" && (
          <div className="gi-pattern">
            <div className="gi-chart-block">
              <div className="gi-chart-title">
                <div>
                  <span className="gi-section-label">BATTING</span>
                  <h4>Strike rate by format</h4>
                </div>
                <span className="gi-chart-unit">RUNS / 100 BALLS</span>
              </div>

              {battingValues.length ? (
                battingValues.map((item) => (
                  <div className="gi-bar-row" key={item.format}>
                    <span>{item.label}</span>
                    <div className="gi-bar-track">
                      <div
                        className={`gi-bar batting ${
                          format === item.format ? "highlight" : ""
                        }`}
                        style={{
                          width: `${(item.value / battingBarMax) * 100}%`,
                        }}
                      />
                    </div>
                    <strong>{fmt(item.value)}</strong>
                  </div>
                ))
              ) : (
                <p>No batting strike-rate comparison is available.</p>
              )}
            </div>

            <div className="gi-chart-block">
              <div className="gi-chart-title">
                <div>
                  <span className="gi-section-label">BOWLING</span>
                  <h4>Economy by format</h4>
                </div>
                <span className="gi-chart-unit">RUNS / OVER</span>
              </div>

              {bowlingValues.length ? (
                bowlingValues.map((item) => (
                  <div className="gi-bar-row" key={item.format}>
                    <span>{item.label}</span>
                    <div className="gi-bar-track">
                      <div
                        className={`gi-bar bowling ${
                          format === item.format ? "highlight" : ""
                        }`}
                        style={{
                          width: `${(item.value / bowlingBarMax) * 100}%`,
                        }}
                      />
                    </div>
                    <strong>{fmt(item.value)}</strong>
                  </div>
                ))
              ) : (
                <p>No bowling economy comparison is available.</p>
              )}
            </div>

            <div className="gi-format-summary">
              {records.map((record) => (
                <article
                  className={`gi-format-badge ${
                    format === record.format ? "selected" : ""
                  }`}
                  key={record.format}
                >
                  <span className="gi-format-name">{record.label}</span>
                  <div className="gi-format-stat-row">
                    <span>Batting SR</span>
                    <strong>
                      {fmt(record.batting?.strike_rate)}
                    </strong>
                  </div>
                  <div className="gi-format-stat-row">
                    <span>Bowling Economy</span>
                    <strong>
                      {fmt(record.bowling?.economy)}
                    </strong>
                  </div>
                </article>
              ))}
            </div>

            <p className="gi-method">
              Bars show recorded rates, not a ranking of formats. A higher
              batting strike rate and a lower bowling economy have different
              meanings. Compare like with like and consider sample size.
            </p>
          </div>
        )}

        {selectedDimension === "focus" && (
          <div className="gi-focus">
            <span className="gi-section-label">
              🔥 ONE PRIORITY / NEXT FIVE MATCHES
            </span>
            <h4>{focusText}</h4>
            <p>
              Record the next five match performances and compare them with
              this baseline. Treat this as a monitoring plan, not a guaranteed
              result or a coaching instruction.
            </p>
          </div>
        )}

        <p className="gi-sample-note">
          {format === "ALL"
            ? "Format comparisons use the available format-specific records."
            : `The selected format is ${selectedLabel}. Game Pattern retains the cross-format comparison for context.`}
          {" "}Small samples can make rates unstable. Missing figures are
          shown as — and are never treated as zero.
        </p>

        <p className="gi-privacy">Based only on public match data.</p>
      </section>

      <style jsx>{`
        .gi-root {
          display: grid;
          gap: 24px;
          width: 100%;
          min-width: 0;
          color: #f4e7d6;
        }

        .gi-card-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          align-items: stretch;
        }

        .gi-card {
          min-width: 0;
          min-height: 235px;
          padding: 22px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          color: #f4e7d6;
          background: #0b2038;
          border: 1px solid rgba(245, 176, 65, 0.25);
          border-radius: 4px;
          cursor: pointer;
          transition: 220ms ease;
        }

        .gi-card:hover {
          transform: translateY(-4px);
          border-color: #f5b041;
        }

        .gi-card.active {
          background: linear-gradient(145deg, #153d60, #0b2038);
          border-color: #f5b041;
          box-shadow: 0 0 24px rgba(245, 176, 65, 0.12);
        }

        .gi-card.opportunities.active {
          border-color: #6ea6cd;
        }

        .gi-card-top {
          width: 100%;
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #f5b041;
          font-size: 10px;
          letter-spacing: 0.12em;
        }

        .gi-card-eyebrow {
          margin-top: 27px;
          color: #91a5b9;
          font-size: 9px;
          letter-spacing: 0.13em;
        }

        .gi-card strong {
          margin-top: 10px;
          font: 600 21px/1.35 Georgia, serif;
        }

        .gi-card-description {
          margin-top: 9px;
          color: #aebdcb;
          font-size: 12px;
          line-height: 1.7;
          flex: 1;
        }

        .gi-card-action {
          margin-top: 18px;
          color: #f5b041;
          font-size: 9px;
          letter-spacing: 0.14em;
        }

        .gi-detail {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
          min-width: 0;
          height: auto;
          padding: 32px;
          overflow: visible;
          background: #0b2038;
          border: 1px solid rgba(245, 176, 65, 0.3);
          border-radius: 4px;
        }

        .gi-detail-heading,
        .gi-evidence,
        .gi-columns,
        .gi-pattern,
        .gi-focus {
          width: 100%;
          min-width: 0;
        }

        .gi-eyebrow,
        .gi-section-label {
          display: block;
          color: #f5b041;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.15em;
        }

        .gi-detail-heading h3 {
          margin: 10px 0;
          color: #f4e7d6;
          font: 600 clamp(26px, 3vw, 34px)/1.25 Georgia, serif;
        }

        .gi-summary {
          max-width: 760px;
          margin: 0;
          color: #b2c0ce;
          font-size: 14px;
          line-height: 1.8;
        }

        .gi-chips {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          gap: 12px;
          margin-top: 13px;
        }

        .gi-chip {
          display: inline-flex;
          align-items: center;
          max-width: 100%;
          min-width: 0;
          padding: 9px 13px;
          color: #e8dcc8;
          background: #102744;
          border: 1px solid rgba(245, 176, 65, 0.24);
          border-radius: 3px;
          font-size: 11px;
          line-height: 1.5;
          white-space: normal;
          overflow-wrap: anywhere;
        }

        .gi-confidence {
          border-color: rgba(110, 166, 205, 0.55);
          color: #b9d8ed;
        }

        .gi-columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 32px;
          align-items: stretch;
        }

        .gi-insight {
          min-width: 0;
          padding: 24px;
          background: #102744;
          border: 1px solid rgba(245, 176, 65, 0.55);
          border-radius: 3px;
        }

        .gi-insight.gi-opportunity {
          border-color: rgba(110, 166, 205, 0.75);
        }

        .gi-insight h4,
        .gi-focus h4,
        .gi-chart-title h4 {
          margin: 12px 0;
          color: #f4e7d6;
          font: 600 20px/1.4 Georgia, serif;
        }

        .gi-big-number {
          display: block;
          margin: 12px 0;
          color: #f5b041;
          font: 600 clamp(30px, 4vw, 42px)/1.2 Georgia, serif;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .gi-insight p,
        .gi-focus p {
          color: #b2c0ce;
          font-size: 13px;
          line-height: 1.8;
        }

        .gi-why {
          margin-top: 18px;
          padding-top: 15px;
          border-top: 1px solid rgba(245, 176, 65, 0.2);
        }

        .gi-why b {
          color: #f5b041;
        }

        .gi-mini-metric {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 8px;
          margin-top: 16px;
          padding-top: 13px;
          border-top: 1px solid rgba(245, 176, 65, 0.2);
          color: #91a5b9;
          font-size: 11px;
        }

        .gi-mini-metric strong {
          color: #f4e7d6;
          font-variant-numeric: tabular-nums;
        }

        .gi-inline-tag {
          display: inline-flex;
          max-width: 100%;
          margin-top: 8px;
          padding: 6px 9px;
          color: #b9d8ed;
          background: rgba(110, 166, 205, 0.1);
          border: 1px solid rgba(110, 166, 205, 0.35);
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .gi-pattern {
          display: grid;
          gap: 26px;
        }

        .gi-chart-block {
          min-width: 0;
          padding: 24px;
          background: #102744;
          border: 1px solid rgba(245, 176, 65, 0.25);
        }

        .gi-chart-title {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 22px;
        }

        .gi-chart-title h4 {
          margin-bottom: 0;
        }

        .gi-chart-unit {
          color: #91a5b9;
          font-size: 9px;
          letter-spacing: 0.12em;
          text-align: right;
        }

        .gi-bar-row {
          display: grid;
          grid-template-columns: 64px minmax(0, 1fr) 58px;
          align-items: center;
          gap: 13px;
          margin: 17px 0;
        }

        .gi-bar-row > span {
          color: #c4d0dc;
          font-size: 12px;
        }

        .gi-bar-row > strong {
          color: #f4e7d6;
          font-size: 12px;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }

        .gi-bar-track {
          width: 100%;
          height: 11px;
          overflow: hidden;
          background: #07182b;
          border-radius: 20px;
        }

        .gi-bar {
          height: 100%;
          min-width: 2px;
          border-radius: 20px;
          transition: width 350ms ease;
        }

        .gi-bar.batting {
          background: linear-gradient(90deg, #8b6846, #f5b041);
        }

        .gi-bar.bowling {
          background: linear-gradient(90deg, #28577b, #6ea6cd);
        }

        .gi-bar.highlight {
          filter: brightness(1.25);
        }

        .gi-format-summary {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .gi-format-badge {
          min-width: 0;
          padding: 18px;
          background: #0b2038;
          border: 1px solid rgba(245, 176, 65, 0.25);
          border-radius: 3px;
        }

        .gi-format-badge.selected {
          border-color: #f5b041;
          box-shadow: inset 0 0 0 1px rgba(245, 176, 65, 0.12);
        }

        .gi-format-name {
          display: block;
          margin-bottom: 13px;
          color: #f5b041;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }

        .gi-format-stat-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          padding: 9px 0;
          border-top: 1px solid rgba(245, 176, 65, 0.12);
          font-size: 14px;
        }

        .gi-format-stat-row span {
          color: #aebdcb;
        }

        .gi-format-stat-row strong {
          color: #f4e7d6;
          font-size: 14px;
          font-variant-numeric: tabular-nums;
          text-align: right;
        }

        .gi-method,
        .gi-sample-note {
          margin: 0;
          color: #91a5b9;
          font-size: 11px;
          line-height: 1.8;
        }

        .gi-focus {
          padding: 28px;
          background: linear-gradient(135deg, #153d60, #102744);
          border: 1px solid rgba(245, 176, 65, 0.5);
        }

        .gi-focus h4 {
          max-width: 850px;
          font-size: clamp(21px, 2.8vw, 29px);
        }

        .gi-privacy {
          margin: 0;
          padding-top: 15px;
          color: #f5b041;
          border-top: 1px solid rgba(245, 176, 65, 0.2);
          font-size: 11px;
          letter-spacing: 0.04em;
        }

        .gi-empty {
          padding: 38px;
          color: #f4e7d6;
          background: #0b2038;
          border: 1px solid rgba(245, 176, 65, 0.25);
        }

        .gi-empty > span {
          color: #f5b041;
          font-size: 28px;
        }

        .gi-empty h3 {
          font: 600 26px Georgia, serif;
        }

        .gi-empty p {
          color: #aebdcb;
        }

        @media (max-width: 900px) {
          .gi-card-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .gi-card-grid,
          .gi-columns {
            grid-template-columns: minmax(0, 1fr);
          }

          .gi-detail {
            padding: 20px;
            gap: 24px;
          }

          .gi-card {
            min-height: 205px;
          }

          .gi-insight,
          .gi-chart-block,
          .gi-focus {
            padding: 19px;
          }

          .gi-bar-row {
            grid-template-columns: 52px minmax(0, 1fr) 48px;
            gap: 8px;
          }

          .gi-chart-title {
            align-items: flex-start;
            flex-direction: column;
          }

          .gi-format-summary {
            gap: 10px;
          }

          .gi-format-badge {
            padding: 13px;
          }

          .gi-format-stat-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 4px;
            font-size: 13px;
          }

          .gi-format-stat-row strong {
            text-align: left;
          }
        }
      `}</style>
    </div>
  );
}
