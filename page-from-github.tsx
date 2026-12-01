"use client";

import { useMemo, useState } from "react";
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

const FORMATS: { value: "ALL" | CricketFormat; label: string }[] = [
  { value: "ALL", label: "All Formats" },
  { value: "TEST", label: "Test" },
  { value: "ODI", label: "ODI" },
  { value: "T20I", label: "T20I" },
  { value: "IPL", label: "IPL" },
];

const DIMENSIONS: {
  id: GrowthDimension;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  symbol: string;
}[] = [
  {
    id: "strengths",
    number: "01",
    eyebrow: "WHAT IS WORKING",
    title: "Your Strengths",
    description:
      "Explore the contributions visible in the available career data.",
    symbol: "✦",
  },
  {
    id: "opportunities",
    number: "02",
    eyebrow: "WHERE TO DEVELOP",
    title: "Opportunities",
    description:
      "Identify questions worth investigating—not unsupported weakness labels.",
    symbol: "◇",
  },
  {
    id: "pattern",
    number: "03",
    eyebrow: "HOW YOU PLAY",
    title: "Game Pattern",
    description:
      "Compare the player's recorded output across formats.",
    symbol: "⌁",
  },
  {
    id: "focus",
    number: "04",
    eyebrow: "WHAT COMES NEXT",
    title: "Your Next Focus",
    description:
      "Choose the next layer of evidence needed for a deeper assessment.",
    symbol: "↗",
  },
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

function numberText(
  value: number | null | undefined,
  digits = 0
) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
}

function getFormatRecords(career: ResolvedPlayerCareer) {
  return FORMATS.filter((item) => item.value !== "ALL").map(
    (item) => ({
      format: item.value as CricketFormat,
      label: item.label,
      record: career.formats[item.value as CricketFormat],
    })
  );
}

export default function PlayerGrowthPage() {
  const [playerName, setPlayerName] = useState(
    "Nitish Kumar Reddy"
  );
  const [career, setCareer] =
    useState<ResolvedPlayerCareer | null>(null);
  const [format, setFormat] =
    useState<"ALL" | CricketFormat>("ALL");
  const [dimension, setDimension] =
    useState<GrowthDimension>("strengths");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const formatRecords = useMemo(
    () => (career ? getFormatRecords(career) : []),
    [career]
  );

  const selectedRecord = useMemo(() => {
    if (!career || format === "ALL") return null;
    return career.formats[format];
  }, [career, format]);

  const selectedBatting =
    format === "ALL"
      ? career?.batting
      : selectedRecord?.batting;

  const selectedBowling =
    format === "ALL"
      ? career?.bowling
      : selectedRecord?.bowling;

  const selectedLabel =
    FORMATS.find((item) => item.value === format)?.label ??
    "All Formats";

  const availableBattingFormats =
    career?.coverage.battingFormats ?? [];

  const availableBowlingFormats =
    career?.coverage.bowlingFormats ?? [];

  async function analyzePlayer(
    event?: FormEvent<HTMLFormElement>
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

    try {
      const slug = slugify(cleanName);

      const response = await fetch(
        `/api/growth?player=${encodeURIComponent(
          cleanName
        )}&slug=${encodeURIComponent(slug)}`,
        { cache: "no-store" }
      );

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.career) {
        throw new Error(
          result.error || "Unable to find this player."
        );
      }

      setCareer(result.career);
      setFormat("ALL");
      setDimension("strengths");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the player."
      );
    } finally {
      setLoading(false);
    }
  }

  const battingMetrics = selectedBatting
    ? [
        {
          label: "Runs",
          value: numberText(selectedBatting.runs),
        },
        {
          label: "Innings",
          value: numberText(selectedBatting.innings),
        },
        {
          label: "Average",
          value: numberText(selectedBatting.average, 2),
        },
        {
          label: "Strike rate",
          value: numberText(selectedBatting.strike_rate, 2),
        },
        {
          label: "Balls faced",
          value: numberText(selectedBatting.balls_faced),
        },
        {
          label: "Dismissals",
          value: numberText(selectedBatting.dismissals),
        },
      ]
    : [];

  const bowlingMetrics = selectedBowling
    ? [
        {
          label: "Wickets",
          value: numberText(selectedBowling.wickets),
        },
        {
          label: "Innings",
          value: numberText(selectedBowling.innings),
        },
        {
          label: "Average",
          value: numberText(selectedBowling.average, 2),
        },
        {
          label: "Economy",
          value: numberText(selectedBowling.economy, 2),
        },
        {
          label: "Bowling strike rate",
          value: numberText(selectedBowling.strike_rate, 2),
        },
        {
          label: "Legal balls",
          value: numberText(selectedBowling.legal_balls),
        },
      ]
    : [];

  function renderMetricGrid(
    metrics: { label: string; value: string }[]
  ) {
    if (!metrics.length) {
      return (
        <p className="empty-note">
          No corresponding records are available in the current dataset.
        </p>
      );
    }

    return (
      <div className="metric-grid">
        {metrics.map((metric) => (
          <div className="metric-card" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>
    );
  }

  function renderFormatTable() {
    return (
      <div
        className="table-wrap"
        role="region"
        aria-label="Career statistics by cricket format"
        tabIndex={0}
      >
        <table>
          <colgroup>
            <col />
            <col />
            <col />
            <col />
            <col />
            <col />
          </colgroup>

          <thead>
            <tr>
              <th scope="col">Format</th>
              <th scope="col">Runs</th>
              <th scope="col">Bat avg</th>
              <th scope="col">Bat SR</th>
              <th scope="col">Wickets</th>
              <th scope="col">Economy</th>
            </tr>
          </thead>

          <tbody>
            {formatRecords.map(
              ({ format: key, label, record }) => (
                <tr key={key}>
                  <td><span className="format-badge">{label}</span></td>
                  <td>{numberText(record.batting?.runs)}</td>
                  <td>
                    {numberText(record.batting?.average, 2)}
                  </td>
                  <td>
                    {numberText(record.batting?.strike_rate, 2)}
                  </td>
                  <td>
                    {numberText(record.bowling?.wickets)}
                  </td>
                  <td>
                    {numberText(record.bowling?.economy, 2)}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function renderDimensionContent() {
    if (!career) {
      return (
        <div className="empty-state">
          <span className="empty-symbol">✦</span>
          <h3>Your analysis starts here.</h3>
          <p>
            Enter a player name above and load the available
            verified career records to explore the four growth
            dimensions.
          </p>
        </div>
      );
    }

    if (dimension === "strengths") {
      return (
        <>
          <div className="analysis-heading">
            <span className="eyebrow">
              01 / CAREER EVIDENCE
            </span>
            <h3>What is working?</h3>
            <p>
              These are recorded contributions in the selected
              context. They are descriptive indicators, not
              rankings against other players.
            </p>
          </div>

          {format === "ALL" ? (
            <>
              <div className="metric-grid">
                <div className="metric-card">
                  <span>Combined batting runs</span>
                  <strong>
                    {numberText(career.batting?.runs)}
                  </strong>
                </div>

                <div className="metric-card">
                  <span>Batting innings</span>
                  <strong>
                    {numberText(career.batting?.innings)}
                  </strong>
                </div>

                <div className="metric-card">
                  <span>Combined wickets</span>
                  <strong>
                    {numberText(career.bowling?.wickets)}
                  </strong>
                </div>

                <div className="metric-card">
                  <span>Bowling innings</span>
                  <strong>
                    {numberText(career.bowling?.innings)}
                  </strong>
                </div>
              </div>

              <h4 className="subheading">
                Format-by-format evidence
              </h4>

              {renderFormatTable()}
            </>
          ) : (
            <>
              <h4 className="subheading">
                Batting contribution
              </h4>
              {renderMetricGrid(battingMetrics)}

              <h4 className="subheading">
                Bowling contribution
              </h4>
              {renderMetricGrid(bowlingMetrics)}
            </>
          )}
        </>
      );
    }

    if (dimension === "opportunities") {
      const battingRecord = selectedBatting;
      const bowlingRecord = selectedBowling;

      return (
        <>
          <div className="analysis-heading">
            <span className="eyebrow">
              02 / QUESTIONS TO INVESTIGATE
            </span>
            <h3>Where can we look deeper?</h3>
            <p>
              Aggregate career figures cannot prove a weakness.
              These prompts identify where more context would
              make an assessment stronger.
            </p>
          </div>

          <div className="insight-list">
            {battingRecord && (
              <article>
                <span>BAT / 01</span>
                <h4>Scoring pace in context</h4>
                <p>
                  Review the strike rate alongside batting role,
                  innings situation and format-specific
                  expectations.
                </p>
                <small>
                  Available evidence:{" "}
                  {numberText(battingRecord.balls_faced)} balls
                  faced · {numberText(battingRecord.innings)} innings
                </small>
              </article>
            )}

            {battingRecord && (
              <article>
                <span>BAT / 02</span>
                <h4>Conversion and dismissals</h4>
                <p>
                  Examine how runs and dismissals are distributed
                  across individual innings before drawing
                  conclusions about consistency.
                </p>
                <small>
                  Available evidence:{" "}
                  {numberText(battingRecord.runs)} runs ·{" "}
                  {numberText(battingRecord.dismissals)} dismissals
                </small>
              </article>
            )}

            {bowlingRecord && (
              <article>
                <span>BOWL / 01</span>
                <h4>Wicket-taking with control</h4>
                <p>
                  Consider bowling average and economy together
                  with overs, match role and opposition quality.
                </p>
                <small>
                  Available evidence:{" "}
                  {numberText(bowlingRecord.wickets)} wickets ·{" "}
                  {numberText(bowlingRecord.legal_balls)} legal balls
                </small>
              </article>
            )}

            {battingRecord && battingRecord.innings < 5 && (
              <article>
                <span>SAMPLE / 01</span>
                <h4>Limited batting sample</h4>
                <p>
                  The available record contains fewer than five
                  batting innings. Avoid strong conclusions until
                  more evidence is available.
                </p>
              </article>
            )}

            {bowlingRecord && bowlingRecord.innings < 5 && (
              <article>
                <span>SAMPLE / 02</span>
                <h4>Limited bowling sample</h4>
                <p>
                  The available record contains fewer than five
                  bowling innings. Treat rate statistics cautiously.
                </p>
              </article>
            )}

            {!battingRecord && !bowlingRecord && (
              <article>
                <span>DATA / 01</span>
                <h4>No records in this context</h4>
                <p>
                  No batting or bowling record was found for this
                  player in the selected format.
                </p>
              </article>
            )}
          </div>

          <p className="method-note">
            TCA does not label a metric weak without a suitable
            benchmark, role context and sufficient sample size.
          </p>
        </>
      );
    }

    if (dimension === "pattern") {
      return (
        <>
          <div className="analysis-heading">
            <span className="eyebrow">
              03 / FORMAT COMPARISON
            </span>
            <h3>How does the record vary?</h3>
            <p>
              Compare each format separately. A Test strike rate
              and a T20 strike rate describe different playing
              contexts.
            </p>
          </div>

          {renderFormatTable()}

          <p className="method-note">
            The current career CSVs provide aggregate format
            records. They do not contain enough information to
            assess match phases, venues, opposition strength or
            innings-by-innings consistency.
          </p>
        </>
      );
    }

    return (
      <>
        <div className="analysis-heading">
          <span className="eyebrow">
            04 / NEXT ANALYSIS PRIORITIES
          </span>
          <h3>What should we examine next?</h3>
          <p>
            The next focus is based on available evidence and
            data coverage—not an automated coaching prescription.
          </p>
        </div>

        <div className="insight-list">
          {selectedBatting && (
            <article>
              <span>PRIORITY / BATTING</span>
              <h4>Build an innings-level view</h4>
              <p>
                Add individual innings, dismissal context and
                scoring progression to understand consistency
                and scoring patterns.
              </p>
            </article>
          )}

          {selectedBowling && (
            <article>
              <span>PRIORITY / BOWLING</span>
              <h4>Build a spell-level view</h4>
              <p>
                Add spell-by-spell data, phase splits and
                dismissal context to understand control and
                wicket-taking patterns.
              </p>
            </article>
          )}

          {format === "ALL" && (
            <article>
              <span>PRIORITY / FORMAT</span>
              <h4>Keep format context visible</h4>
              <p>
                Use each format's own average, strike rate and
                economy for interpretation. Combined totals are
                useful for volume, not direct format comparisons.
              </p>
            </article>
          )}

          <article>
            <span>PRIORITY / DATA QUALITY</span>
            <h4>Expand evidence coverage</h4>
            <p>
              Add match conditions, opposition, batting position
              and role metadata before making more specific
              development assessments.
            </p>
          </article>
        </div>
      </>
    );
  }

  return (
    <main className="growth-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            TCA CRICKET INTELLIGENCE / FIRST PRODUCT
          </span>

          <span className="hero-kicker">
            01 — PERFORMANCE UNDERSTANDING
          </span>

          <h1>
            <span>YOUR GAME.</span>
            <em>YOUR GROWTH.</em>
          </h1>

          <p>
            Cricket performance is more than numbers. Discover
            what the available evidence says about your game,
            understand where deeper analysis is needed, and find
            a clearer direction for development.
          </p>

          <a href="#growth-workspace" className="hero-link">
            EXPLORE YOUR GROWTH <span>↗</span>
          </a>
        </div>

        <div
          className="hero-art"
          role="img"
          aria-label="TCA Player Growth"
        >
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-monogram">PG</div>
          <span className="art-top">
            TCA / PLAYER GROWTH
          </span>
          <span className="art-bottom">
            PERFORMANCE · POTENTIAL
          </span>
          <span className="art-side">ALL FORMATS</span>
        </div>
      </section>

      <section
        className="workspace section"
        id="growth-workspace"
      >
        <div className="section-heading">
          <span className="eyebrow">
            01 / INTERACTIVE GROWTH FRAMEWORK
          </span>

          <h2>Understand your game.</h2>

          <p>
            Select a player, choose a format and explore four
            dimensions using the available career records.
          </p>
        </div>

        <form
          className="player-search"
          onSubmit={analyzePlayer}
        >
          <label htmlFor="growth-player">
            PLAYER NAME
          </label>

          <div className="search-row">
            <input
              id="growth-player"
              value={playerName}
              onChange={(event) =>
                setPlayerName(event.target.value)
              }
              placeholder="e.g. Nitish Kumar Reddy"
              autoComplete="off"
            />

            <button type="submit" disabled={loading}>
              {loading ? "LOADING..." : "LOAD PLAYER ↗"}
            </button>
          </div>

          <p className="helper">
            Enter a name available in the TCA Cricsheet datasets.
            Player identity is resolved through the existing
            statistics service.
          </p>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
        </form>

        {career && (
          <div className="player-loaded">
            <div className="loaded-details">
              <span className="eyebrow">
                PLAYER LOADED / VERIFIED DATA MATCH
              </span>

              <h3>{career.player}</h3>

              <p>
                Identity method: {career.identity.method} · Source ID:{" "}
                {career.identity.playerId}
              </p>
            </div>

            <span className="loaded-mark">
              ✓ DATA CONNECTED
            </span>
          </div>
        )}

        <div className="format-heading">
          <div>
            <span className="eyebrow">SELECT FORMAT</span>
            <h3>Choose your playing context.</h3>
          </div>

          <span className="option-count">
            05 OPTIONS
          </span>
        </div>

        <div
          className="format-selector"
          role="group"
          aria-label="Select cricket format"
        >
          {FORMATS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={
                format === item.value
                  ? "format-button active"
                  : "format-button"
              }
              aria-pressed={format === item.value}
              onClick={() => setFormat(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="context-strip">
          <span>ANALYSIS CONTEXT</span>

          <strong>{selectedLabel.toUpperCase()}</strong>

          <p>
            {format === "ALL"
              ? "Combined career totals are shown for volume. Format-specific rates remain separate."
              : `Showing the ${selectedLabel} record only. Missing figures remain unavailable rather than being treated as zero.`}
          </p>
        </div>

        <div className="dimension-heading">
          <span className="eyebrow">
            02 / FOUR DIMENSIONS OF DEVELOPMENT
          </span>

          <h2>Where do you want to grow?</h2>

          <span className="dimension-hint">
            SELECT A DIMENSION ↘
          </span>
        </div>

        <div className="dimension-grid">
          {DIMENSIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDimension(item.id)}
              aria-pressed={dimension === item.id}
              className={
                dimension === item.id
                  ? "dimension-card selected"
                  : "dimension-card"
              }
            >
              <div className="dimension-top">
                <span>{item.number} / TCA PG</span>
                <span className="dimension-symbol">
                  {item.symbol}
                </span>
              </div>

              <span className="dimension-eyebrow">
                {item.eyebrow}
              </span>

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <span className="dimension-action">
                {dimension === item.id
                  ? "SELECTED ↗"
                  : "EXPLORE ↗"}
              </span>
            </button>
          ))}
        </div>

        <section
          className="analysis-panel"
          aria-live="polite"
        >
          {renderDimensionContent()}
        </section>

        {career && (
          <div className="coverage-panel">
            <span className="eyebrow">
              DATA COVERAGE / SOURCE TRANSPARENCY
            </span>

            <h3>What records are available?</h3>

            <div className="coverage-columns">
              <div>
                <span>Batting formats</span>
                <strong className="coverage-chip-list">
                  {availableBattingFormats.length ? (
                    availableBattingFormats.map((item) => (
                      <span className="coverage-chip" key={item}>{item}</span>
                    ))
                  ) : (
                    <span className="coverage-empty">No records</span>
                  )}
                </strong>
              </div>

              <div>
                <span>Bowling formats</span>
                <strong className="coverage-chip-list">
                  {availableBowlingFormats.length ? (
                    availableBowlingFormats.map((item) => (
                      <span className="coverage-chip" key={item}>{item}</span>
                    ))
                  ) : (
                    <span className="coverage-empty">No records</span>
                  )}
                </strong>
              </div>
            </div>

            <p>{career.coverage.note}</p>

            <p className="source-line">
              SOURCE: Cricsheet processed datasets · TCA identity
              resolution
            </p>
          </div>
        )}

        {!career && !hasSearched && (
          <div className="empty-state initial-state">
            <span className="empty-symbol">PG</span>

            <h3>Ready when you are.</h3>

            <p>
              Load a player to replace this preview with real
              career records from the TCA statistics layer.
            </p>
          </div>
        )}
      </section>

      <section className="principles section">
        <div className="section-heading">
          <span className="eyebrow">
            03 / THE TCA PRINCIPLES
          </span>
          <h2>Evidence first. Always.</h2>
        </div>

        <div className="principle-grid">
          {[
            [
              "01",
              "Evidence First",
              "Every insight must connect to evidence.",
            ],
            [
              "02",
              "Context Matters",
              "Sample size and time period must be visible.",
            ],
            [
              "03",
              "Performance in Context",
              "Format, role and match circumstances matter.",
            ],
            [
              "04",
              "Growth Over Labels",
              "Development matters more than arbitrary rankings.",
            ],
          ].map(([number, title, description]) => (
            <article
              key={number}
              className="principle-card"
            >
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="growth-footer">
        <span className="eyebrow">
          THE CRICKET ALCHEMIST
        </span>

        <h2>
          Better understanding.
          <br />
          <em>Better possibilities.</em>
        </h2>

        <a href="/">BACK TO TCA HOME ↗</a>

        <p>
          THE CRICKET ALCHEMIST · TCA PLAYER GROWTH · CRICKET,
          UNDERSTOOD.
        </p>

        <small>© 2026 TCA</small>
      </footer>

      <style jsx>{`
        .growth-page {
          --navy: #0a1931;
          --panel: #102744;
          --panel-dark: #0b2038;
          --gold: #dcad79;
          --cream: #f4e7d6;
          --muted: #91a5b9;
          --line: rgba(220, 173, 121, 0.28);

          isolation: isolate;
          position: relative;
          width: 100%;
          min-height: 100vh;
          overflow: hidden;
          background: #071426;
          color: var(--cream);
          font-family: Arial, Helvetica, sans-serif;
          line-height: 1.6;
        }

        .growth-page,
        .growth-page * {
          box-sizing: border-box;
        }

        .growth-page h1,
        .growth-page h2,
        .growth-page h3,
        .growth-page h4,
        .growth-page p {
          max-width: 100%;
          overflow-wrap: break-word;
        }

        .growth-page h1,
        .growth-page h2,
        .growth-page h3,
        .growth-page h4 {
          line-height: 1.25;
        }

        .growth-page p {
          line-height: 1.8;
        }

        .growth-page button,
        .growth-page input {
          font-family: inherit;
          line-height: 1.5;
        }

        .growth-page button {
          -webkit-tap-highlight-color: transparent;
        }

        .section {
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
          padding: 80px 0;
        }

        .eyebrow,
        .hero-kicker,
        .art-top,
        .art-bottom,
        .art-side {
          color: var(--gold);
          font-size: 10px;
          letter-spacing: 0.19em;
          font-weight: 700;
        }

        /* HERO */

        .hero {
          min-height: 590px;
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
          align-items: center;
          gap: 50px;
          padding: 90px max(
            24px,
            calc((100vw - 1180px) / 2)
          );
          background:
            radial-gradient(
              circle at 80% 45%,
              rgba(35, 83, 126, 0.28),
              transparent 38%
            ),
            linear-gradient(120deg, #071426, #0b2340);
          border-bottom: 1px solid rgba(220, 173, 121, 0.18);
        }

        .hero-copy {
          min-width: 0;
        }

        .hero-kicker {
          display: block;
          margin-top: 48px;
          color: var(--muted);
        }

        .hero h1 {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          width: 100%;
          margin: 24px 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(42px, 5.7vw, 78px);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.045em;
        }

        .hero h1 span,
        .hero h1 em {
          display: block;
          max-width: 100%;
          white-space: nowrap;
        }

        .hero h1 em,
        .growth-footer h2 em {
          color: var(--gold);
          font-style: normal;
        }

        .hero-copy > p,
        .section-heading > p {
          max-width: 590px;
          color: #b7c6d5;
          font-size: 15px;
          line-height: 1.9;
        }

        .hero-link,
        .growth-footer a {
          display: inline-flex;
          align-items: center;
          gap: 20px;
          color: var(--gold);
          text-decoration: none;
          letter-spacing: 0.12em;
          font-size: 11px;
          font-weight: 800;
          margin-top: 28px;
          border-bottom: 1px solid rgba(220, 173, 121, 0.5);
          padding-bottom: 12px;
        }

        .hero-link:focus-visible,
        .growth-footer a:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 5px;
        }

        .hero-art {
          min-width: 0;
          min-height: 370px;
          position: relative;
          display: grid;
          place-items: center;
          border: 1px solid var(--line);
          background: linear-gradient(
            145deg,
            rgba(17, 51, 84, 0.72),
            rgba(7, 20, 38, 0.5)
          );
          overflow: hidden;
        }

        .orbit {
          position: absolute;
          width: 270px;
          height: 270px;
          border: 1px solid rgba(220, 173, 121, 0.3);
          border-radius: 50%;
          pointer-events: none;
        }

        .orbit-one {
          transform: scaleX(1.5) rotate(35deg);
        }

        .orbit-two {
          transform: scaleX(0.8) rotate(-35deg);
        }

        .hero-monogram {
          position: relative;
          z-index: 1;
          font-size: 110px;
          font-weight: 800;
          letter-spacing: -0.09em;
          color: var(--cream);
          text-shadow: 0 0 45px rgba(110, 166, 205, 0.3);
        }

        .art-top,
        .art-bottom,
        .art-side {
          position: absolute;
        }

        .art-top {
          top: 24px;
          left: 25px;
        }

        .art-bottom {
          bottom: 24px;
          left: 25px;
        }

        .art-side {
          right: 20px;
          top: 50%;
          writing-mode: vertical-rl;
        }

        /* SECTION HEADINGS */

        .section-heading {
          margin-bottom: 42px;
        }

        .section-heading h2,
        .dimension-heading h2,
        .growth-footer h2 {
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 600;
        }

        .section-heading h2,
        .dimension-heading h2 {
          font-size: clamp(34px, 4vw, 52px);
          letter-spacing: -0.035em;
          margin: 14px 0;
        }

        /* PLAYER SEARCH */

        .player-search {
          padding: 24px;
          background: var(--panel-dark);
          border: 1px solid var(--line);
          margin-bottom: 40px;
        }

        .player-search label {
          display: block;
          color: var(--gold);
          font-size: 10px;
          letter-spacing: 0.16em;
          margin-bottom: 12px;
          font-weight: 800;
        }

        .search-row {
          display: flex;
          align-items: stretch;
          gap: 12px;
          width: 100%;
        }

        .search-row input {
          flex: 1;
          min-width: 0;
          width: 100%;
          color: var(--cream);
          background: #071426;
          border: 1px solid #294563;
          border-radius: 2px;
          padding: 16px;
          outline: none;
          font-size: 14px;
        }

        .search-row input:focus {
          border-color: var(--gold);
          box-shadow: 0 0 0 2px rgba(220, 173, 121, 0.12);
        }

        .search-row button {
          flex-shrink: 0;
          border: 1px solid var(--gold);
          border-radius: 2px;
          background: var(--gold);
          color: #071426;
          padding: 0 24px;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: filter 0.2s ease;
        }

        .search-row button:hover:not(:disabled) {
          filter: brightness(1.1);
        }

        .search-row button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .search-row button:focus-visible,
        .format-button:focus-visible,
        .dimension-card:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 4px;
        }

        .helper,
        .coverage-panel p,
        .method-note {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .error-message {
          color: #ffaaa0;
          font-size: 13px;
          line-height: 1.7;
        }

        /* LOADED PLAYER */

        .player-loaded {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 24px;
          margin: -16px 0 40px;
          background: rgba(20, 65, 83, 0.42);
          border: 1px solid rgba(110, 166, 205, 0.35);
        }

        .loaded-details {
          min-width: 0;
        }

        .player-loaded h3 {
          margin: 8px 0 4px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 26px;
          line-height: 1.35;
        }

        .player-loaded p {
          margin: 0;
          color: #9eb3c7;
          font-size: 11px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .loaded-mark {
          flex-shrink: 0;
          color: #a6d7bb;
          font-size: 10px;
          letter-spacing: 0.12em;
        }

        /* FORMAT SELECTOR */

        .format-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
          margin-top: 15px;
          margin-bottom: 24px;
        }

        .format-heading h3 {
          margin: 8px 0 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 23px;
          line-height: 1.4;
        }

        .option-count,
        .dimension-hint {
          color: var(--gold);
          font-size: 10px;
          letter-spacing: 0.14em;
        }

        .format-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 22px;
        }

        .format-button {
          padding: 13px 20px;
          border: 1px solid #294563;
          border-radius: 2px;
          background: transparent;
          color: #bdcbd8;
          cursor: pointer;
          font-size: 11px;
          letter-spacing: 0.04em;
          transition:
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .format-button:hover {
          border-color: var(--gold);
        }

        .format-button.active {
          color: #071426;
          background: var(--gold);
          border-color: var(--gold);
          font-weight: 800;
        }

        .context-strip {
          padding: 24px;
          background: var(--panel-dark);
          border-left: 2px solid var(--gold);
          margin-bottom: 80px;
        }

        .context-strip span,
        .context-strip strong {
          display: block;
        }

        .context-strip span {
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 0.16em;
        }

        .context-strip strong {
          margin: 9px 0;
          font-size: 17px;
          line-height: 1.4;
        }

        .context-strip p {
          color: #9eb2c6;
          margin: 0;
          font-size: 12px;
          line-height: 1.7;
        }

        /* FOUR GROWTH DIMENSIONS */

        .dimension-heading {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: end;
          column-gap: 24px;
          row-gap: 13px;
          margin-bottom: 30px;
        }

        .dimension-heading > .eyebrow {
          grid-column: 1 / -1;
        }

        .dimension-heading h2 {
          max-width: 680px;
          text-align: left;
          margin: 0;
          font-size: clamp(34px, 4.2vw, 52px);
          line-height: 1.15;
        }

        .dimension-hint {
          align-self: end;
          justify-self: end;
          padding-bottom: 7px;
          white-space: nowrap;
        }

        .dimension-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          width: 100%;
          align-items: stretch;
        }

        .dimension-card {
          appearance: none;
          min-width: 0;
          width: 100%;
          min-height: 270px;
          display: flex;
          flex-direction: column;
          text-align: left;
          padding: 24px;
          color: var(--cream);
          background: var(--panel-dark);
          border: 1px solid var(--line);
          border-radius: 3px;
          cursor: pointer;
          transition:
            border-color 0.25s ease,
            transform 0.25s ease,
            background 0.25s ease,
            box-shadow 0.25s ease;
        }

        .dimension-card:hover {
          transform: translateY(-4px);
          border-color: var(--gold);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
        }

        .dimension-card.selected {
          background: linear-gradient(
            150deg,
            #153d60,
            #0b2038
          );
          border-color: var(--gold);
          box-shadow:
            inset 0 0 25px rgba(220, 173, 121, 0.035),
            0 0 20px rgba(220, 173, 121, 0.07);
        }

        .dimension-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 0.1em;
        }

        .dimension-symbol {
          font-size: 20px;
        }

        .dimension-eyebrow {
          display: block;
          margin-top: 30px;
          color: #8fa8c0;
          font-size: 9px;
          letter-spacing: 0.12em;
        }

        .dimension-card h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          line-height: 1.4;
          margin: 12px 0 9px;
        }

        .dimension-card p {
          color: #a8b9ca;
          font-size: 12px;
          line-height: 1.8;
          margin: 0;
          flex: 1;
        }

        .dimension-action {
          display: block;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 0.12em;
          margin-top: 22px;
        }

        /* ANALYSIS PANEL */

        .analysis-panel {
          margin-top: 30px;
          padding: 32px;
          background: var(--panel-dark);
          border: 1px solid var(--line);
          min-height: 340px;
        }

        .analysis-heading {
          margin-bottom: 30px;
        }

        .analysis-heading h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(25px, 3vw, 32px);
          line-height: 1.35;
          margin: 11px 0;
        }

        .analysis-heading p {
          color: #a6b8c9;
          max-width: 720px;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        /* STATISTIC CARDS */

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
          align-items: stretch;
        }

        .metric-card {
          min-width: 0;
          min-height: 132px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 24px;
          background: #07182b;
          border: 1px solid rgba(220, 173, 121, 0.48);
          border-radius: 3px;
          transition:
            border-color 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .metric-card:hover {
          border-color: var(--gold);
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.18);
        }

        .metric-card span {
          display: block;
          width: 100%;
          color: #a8b9ca;
          font-size: 10px;
          line-height: 1.6;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          overflow-wrap: anywhere;
        }

        .metric-card strong {
          display: block;
          width: 100%;
          margin: 0;
          color: var(--gold);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(27px, 3vw, 37px);
          line-height: 1.2;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .subheading {
          margin: 36px 0 16px;
          color: var(--gold);
          font-size: 11px;
          line-height: 1.5;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        /* SIX-COLUMN FORMAT TABLE */

        .table-wrap {
          display: block;
          width: 100%;
          max-width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          border: 1px solid #294563;
          border-radius: 3px;
          background: #07182b;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: var(--gold) #102744;
        }

        .table-wrap:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 3px;
        }

        .table-wrap table {
          width: 100%;
          min-width: 780px;
          table-layout: fixed;
          border-collapse: collapse;
          border-spacing: 0;
        }

        .table-wrap col {
          width: 16.666%;
        }

        .table-wrap th,
        .table-wrap td {
          width: 16.666%;
          padding: 17px 12px;
          border-bottom: 1px solid #203b55;
          font-size: 11px;
          line-height: 1.6;
          white-space: nowrap;
          text-align: center;
          vertical-align: middle;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .table-wrap th:first-child,
        .table-wrap td:first-child {
          text-align: left;
          padding-left: 18px;
        }

        .table-wrap th {
          color: var(--gold);
          background: #102744;
          font-size: 9px;
          letter-spacing: 0.08em;
          font-weight: 800;
        }

        .table-wrap td {
          color: #d6e0e9;
          font-variant-numeric: tabular-nums;
        }

        .table-wrap tbody tr:last-child td {
          border-bottom: 0;
        }

        .table-wrap tbody tr {
          transition: background 0.18s ease;
        }

        .table-wrap tbody tr:hover {
          background: rgba(110, 166, 205, 0.08);
        }

        .table-wrap td:first-child {
          color: var(--cream);
          font-weight: 700;
        }

        /* INSIGHT AND PRIORITY CARDS */

        .insight-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .insight-list article {
          min-width: 0;
          min-height: 180px;
          padding: 24px;
          background: #07182b;
          border: 1px solid #294563;
          border-radius: 3px;
        }

        .insight-list article > span {
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 0.14em;
        }

        .insight-list h4 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 18px;
          line-height: 1.45;
          margin: 13px 0 9px;
        }

        .insight-list p {
          color: #a6b8c9;
          font-size: 12px;
          line-height: 1.8;
          margin: 0 0 12px;
        }

        .insight-list small {
          color: #91a5b9;
          font-size: 10px;
          line-height: 1.7;
        }

        .method-note {
          margin-top: 24px;
          padding: 17px 19px;
          border-left: 2px solid var(--gold);
          background: #07182b;
        }

        .empty-note {
          color: #9eb2c6;
          font-size: 12px;
          line-height: 1.7;
        }

        .empty-state {
          text-align: center;
          max-width: 560px;
          margin: 35px auto;
          padding: 35px 20px;
        }

        .empty-symbol {
          color: var(--gold);
          font-size: 30px;
          letter-spacing: 0.1em;
        }

        .empty-state h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 25px;
          line-height: 1.4;
          margin: 12px 0;
        }

        .empty-state p {
          color: #9eb2c6;
          font-size: 12px;
          line-height: 1.8;
        }

        /* DATA COVERAGE */

        .coverage-panel {
          margin-top: 24px;
          padding: 26px;
          border: 1px solid #294563;
          background: rgba(11, 32, 56, 0.55);
        }

        .coverage-panel h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 22px;
          line-height: 1.4;
          margin: 11px 0 21px;
        }

        .coverage-columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .coverage-columns div {
          min-width: 0;
          background: #0b2038;
          border: 1px solid rgba(220, 173, 121, 0.16);
          padding: 20px;
        }

        .coverage-columns span,
        .coverage-columns strong {
          display: block;
        }

        .coverage-columns span {
          color: #8fa8c0;
          font-size: 10px;
          margin-bottom: 9px;
        }

        .coverage-columns strong {
          color: var(--cream);
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .source-line {
          color: var(--gold) !important;
          font-size: 9px !important;
          letter-spacing: 0.1em;
        }

        /* TCA PRINCIPLES */

        .principles {
          border-top: 1px solid #1b3550;
        }

        .principle-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .principle-card {
          min-width: 0;
          min-height: 170px;
          border-top: 1px solid var(--gold);
          padding: 22px 8px;
        }

        .principle-card > span {
          color: var(--gold);
          font-size: 10px;
        }

        .principle-card h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 18px;
          line-height: 1.45;
          margin: 18px 0 8px;
        }

        .principle-card p {
          color: #9eb2c6;
          font-size: 11px;
          line-height: 1.7;
        }

        /* FOOTER */

        .growth-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 75px 24px 28px;
          text-align: center;
          background: #050f1d;
          border-top: 1px solid rgba(220, 173, 121, 0.2);
        }

        .growth-footer h2 {
          font-size: clamp(32px, 5vw, 55px);
          line-height: 1.25;
          margin: 20px 0;
        }

        .growth-footer p {
          color: #8298ad;
          font-size: 9px;
          line-height: 1.8;
          letter-spacing: 0.12em;
          margin-top: 60px;
        }

        .growth-footer small {
          color: #60758a;
          font-size: 9px;
        }

        /* TABLET */

        @media (max-width: 1050px) {
          .dimension-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .dimension-card {
            min-height: 245px;
          }

          .principle-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 900px) {
          .hero {
            grid-template-columns: minmax(0, 1fr);
            gap: 42px;
          }

          .hero-copy {
            max-width: 760px;
          }

          .hero-art {
            min-height: 280px;
          }

          .hero h1 {
            font-size: clamp(44px, 8vw, 72px);
          }
        }

        /* MOBILE */

        @media (max-width: 600px) {
          .section {
            width: calc(100% - 32px);
            padding: 64px 0;
          }

          .hero {
            padding: 68px 20px;
            gap: 35px;
          }

          .hero-kicker {
            margin-top: 36px;
          }

          .hero h1 {
            font-size: clamp(35px, 8.2vw, 48px);
            line-height: 1.12;
            gap: 7px;
          }

          .hero-art {
            min-height: 230px;
          }

          .hero-monogram {
            font-size: 82px;
          }

          .player-search {
            padding: 20px;
          }

          .search-row {
            flex-direction: column;
          }

          .search-row button {
            min-height: 48px;
          }

          .player-loaded {
            align-items: flex-start;
            flex-direction: column;
            padding: 20px;
          }

          .format-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
          }

          .dimension-heading {
            grid-template-columns: minmax(0, 1fr);
            row-gap: 12px;
            align-items: start;
          }

          .dimension-heading h2 {
            text-align: left;
            font-size: clamp(32px, 8vw, 42px);
          }

          .dimension-hint {
            justify-self: start;
            padding: 0;
          }

          .dimension-grid,
          .insight-list {
            grid-template-columns: minmax(0, 1fr);
          }

          .dimension-card {
            min-height: 220px;
          }

          .metric-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .metric-card {
            min-height: 116px;
            padding: 18px;
          }

          .metric-card strong {
            font-size: 27px;
          }

          .coverage-columns {
            grid-template-columns: minmax(0, 1fr);
          }

          .principle-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .option-count {
            margin-top: 0;
          }

          .analysis-panel {
            padding: 22px 16px;
          }

          .context-strip {
            margin-bottom: 64px;
          }

          .table-wrap {
            width: 100%;
          }

          .table-wrap table {
            min-width: 780px;
          }

          .table-wrap th,
          .table-wrap td {
            padding: 14px 12px;
          }

          .insight-list article {
            min-height: auto;
          }

          .growth-footer {
            padding: 65px 20px 25px;
          }
        }

        @media (max-width: 380px) {
          .metric-grid,
          .principle-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .section-heading h2,
          .dimension-heading h2 {
            font-size: 32px;
          }

          .hero h1 {
            font-size: clamp(32px, 8.5vw, 38px);
          }

          .player-search {
            padding: 18px;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .growth-page *,
          .growth-page *::before,
          .growth-page *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }

        /* =========================================================
           TCA PLAYER GROWTH — LAYOUT SAFETY + RESPONSIVE POLISH
           These rules intentionally override the earlier base styles.
           ========================================================= */

        .growth-page {
          width: 100%;
          max-width: 100%;
          overflow-x: clip;
          overflow-y: visible;
          isolation: isolate;
        }

        .growth-page *,
        .growth-page *::before,
        .growth-page *::after {
          box-sizing: border-box;
        }

        .growth-page :where(section, article, header, footer, form, div) {
          min-width: 0;
        }

        .growth-page :where(h1, h2, h3, h4, p, span, strong, small, a, label, button) {
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: normal;
          text-decoration-skip-ink: auto;
        }

        .growth-page :where(h1, h2, h3, h4, p) {
          position: relative;
          inset: auto;
          float: none;
          transform: none;
          height: auto;
          text-indent: 0;
          white-space: normal;
        }

        .growth-page :where(h1, h2, h3, h4) {
          display: block;
          font-weight: inherit;
          letter-spacing: normal;
          line-height: 1.22;
        }

        .growth-page :where(p) {
          display: block;
          line-height: 1.8;
        }

        .growth-page :where(button, input, a) {
          max-width: 100%;
        }

        .growth-page .section {
          width: min(1180px, calc(100% - 64px));
          margin-inline: auto;
          padding-block: clamp(64px, 7vw, 96px);
        }

        /* HERO: never force a long headline outside its column. */
        .growth-page .hero {
          width: 100%;
          min-height: 0;
          grid-template-columns: minmax(0, 1.08fr) minmax(300px, 0.92fr);
          gap: clamp(28px, 4vw, 64px);
          align-items: center;
          padding: clamp(64px, 7vw, 96px) max(32px, calc((100vw - 1180px) / 2));
        }

        .growth-page .hero-copy {
          width: 100%;
          max-width: 720px;
          min-width: 0;
        }

        .growth-page .hero-kicker {
          margin-top: clamp(28px, 4vw, 48px);
          line-height: 1.7;
        }

        .growth-page .hero h1 {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.08em;
          width: 100%;
          margin: clamp(18px, 2.5vw, 28px) 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(38px, 5.25vw, 76px);
          font-weight: 700;
          line-height: 1.12;
          letter-spacing: -0.045em;
        }

        .growth-page .hero h1 span,
        .growth-page .hero h1 em {
          display: block;
          width: fit-content;
          max-width: 100%;
          white-space: normal;
          overflow-wrap: normal;
          line-height: 1.12;
        }

        .growth-page .hero-copy > p {
          max-width: 590px;
          margin: 0;
          line-height: 1.9;
        }

        .growth-page .hero-link {
          margin-top: 28px;
          line-height: 1.5;
        }

        .growth-page .hero-art {
          width: 100%;
          min-width: 0;
          min-height: clamp(260px, 31vw, 390px);
        }

        .growth-page .hero-monogram {
          max-width: 100%;
          font-size: clamp(76px, 10vw, 110px);
          line-height: 1;
        }

        /* Section headings: independent rows with clear breathing room. */
        .growth-page .section-heading {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          margin: 0 0 clamp(28px, 4vw, 44px);
        }

        .growth-page .section-heading h2,
        .growth-page .dimension-heading h2 {
          width: 100%;
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(32px, 4vw, 52px);
          line-height: 1.18;
          letter-spacing: -0.035em;
        }

        .growth-page .section-heading > p {
          margin: 0;
        }

        /* Search and player identity. */
        .growth-page .player-search {
          width: 100%;
          padding: clamp(18px, 3vw, 28px);
          margin: 0 0 36px;
          border-radius: 8px;
        }

        .growth-page .player-search label {
          line-height: 1.6;
        }

        .growth-page .search-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: stretch;
          gap: 12px;
        }

        .growth-page .search-row input {
          min-width: 0;
          min-height: 54px;
          line-height: 1.5;
        }

        .growth-page .search-row button {
          min-height: 54px;
          white-space: normal;
          line-height: 1.4;
        }

        .growth-page .helper,
        .growth-page .error-message {
          margin: 14px 0 0;
        }

        .growth-page .player-loaded {
          width: 100%;
          margin: 0 0 42px;
          padding: clamp(18px, 3vw, 28px);
          border-radius: 8px;
          flex-wrap: wrap;
        }

        .growth-page .loaded-details {
          flex: 1 1 280px;
        }

        .growth-page .player-loaded h3 {
          margin: 10px 0 6px;
          font-size: clamp(22px, 2.5vw, 30px);
          line-height: 1.25;
        }

        .growth-page .loaded-mark {
          white-space: normal;
          line-height: 1.6;
        }

        /* Format selector. */
        .growth-page .format-heading {
          align-items: flex-end;
          margin: 0 0 20px;
        }

        .growth-page .format-heading h3 {
          margin: 8px 0 0;
          font-size: clamp(20px, 2.2vw, 25px);
          line-height: 1.35;
        }

        .growth-page .option-count {
          flex: 0 0 auto;
          line-height: 1.6;
        }

        .growth-page .format-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 0 0 22px;
        }

        .growth-page .format-button {
          min-height: 46px;
          padding: 11px 18px;
          border-radius: 6px;
          line-height: 1.4;
        }

        .growth-page .context-strip {
          margin: 0 0 clamp(56px, 7vw, 84px);
          padding: clamp(18px, 3vw, 26px);
          border-radius: 0 8px 8px 0;
        }

        .growth-page .context-strip strong {
          line-height: 1.45;
        }

        .growth-page .context-strip p {
          margin: 0;
        }

        /* Four dimensions: equal-height cards, flexible text, no clipping. */
        .growth-page .dimension-heading {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: end;
          column-gap: 24px;
          row-gap: 14px;
          margin: 0 0 28px;
        }

        .growth-page .dimension-heading > .eyebrow {
          grid-column: 1 / -1;
          line-height: 1.7;
        }

        .growth-page .dimension-heading h2 {
          min-width: 0;
          line-height: 1.16;
        }

        .growth-page .dimension-hint {
          max-width: 100%;
          line-height: 1.6;
          white-space: normal;
        }

        .growth-page .dimension-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          align-items: stretch;
          gap: 16px;
          width: 100%;
        }

        .growth-page .dimension-card {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          min-width: 0;
          min-height: 290px;
          height: 100%;
          padding: clamp(18px, 2vw, 25px);
          border-radius: 9px;
          text-align: left;
          white-space: normal;
          overflow: hidden;
        }

        .growth-page .dimension-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          min-height: 28px;
          line-height: 1.5;
        }

        .growth-page .dimension-top > span:first-child {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .growth-page .dimension-symbol {
          flex: 0 0 auto;
          line-height: 1;
        }

        .growth-page .dimension-eyebrow {
          display: block;
          margin-top: 28px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .growth-page .dimension-card h3 {
          margin: 12px 0 10px;
          font-size: clamp(18px, 1.65vw, 22px);
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .growth-page .dimension-card p {
          flex: 1 1 auto;
          margin: 0;
          font-size: 12px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .growth-page .dimension-action {
          display: block;
          margin-top: 24px;
          padding-top: 12px;
          line-height: 1.5;
        }

        .growth-page .dimension-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.25), 0 0 20px rgba(220, 173, 121, 0.08);
        }

        .growth-page .dimension-card.selected {
          box-shadow: inset 0 0 0 1px rgba(220, 173, 121, 0.2), 0 12px 30px rgba(0, 0, 0, 0.2);
        }

        /* Analysis panel and all of its content. */
        .growth-page .analysis-panel {
          width: 100%;
          min-width: 0;
          min-height: 340px;
          margin: 28px 0 0;
          padding: clamp(20px, 3.5vw, 36px);
          border-radius: 10px;
          overflow: visible;
        }

        .growth-page .analysis-heading {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          margin: 0 0 30px;
        }

        .growth-page .analysis-heading h3 {
          width: 100%;
          margin: 0;
          font-size: clamp(24px, 3vw, 34px);
          line-height: 1.2;
        }

        .growth-page .analysis-heading p {
          margin: 0;
          max-width: 760px;
        }

        .growth-page .subheading {
          display: block;
          margin: 34px 0 16px;
          line-height: 1.6;
        }

        /* Metrics: six items become 3 / 2 / 1 columns responsively. */
        .growth-page .metric-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: stretch;
          gap: 14px;
          width: 100%;
        }

        .growth-page .metric-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: flex-start;
          gap: 18px;
          min-width: 0;
          min-height: 142px;
          padding: clamp(18px, 2.4vw, 25px);
          border-radius: 8px;
        }

        .growth-page .metric-card span {
          min-height: 2.8em;
          font-size: 10px;
          line-height: 1.65;
          letter-spacing: 0.1em;
          overflow-wrap: anywhere;
        }

        .growth-page .metric-card strong {
          margin-top: auto;
          font-size: clamp(26px, 3vw, 38px);
          line-height: 1.15;
          overflow-wrap: anywhere;
        }

        /* Table remains six columns and scrolls instead of crushing text. */
        .growth-page .table-wrap {
          width: 100%;
          max-width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          border-radius: 8px;
          overscroll-behavior-x: contain;
        }

        .growth-page .table-wrap table {
          width: 100%;
          min-width: 720px;
          table-layout: fixed;
        }

        .growth-page .table-wrap th,
        .growth-page .table-wrap td {
          padding: 17px 14px;
          line-height: 1.55;
          white-space: nowrap;
          text-overflow: clip;
        }

        /* Insight cards: text grows naturally; no fixed-height collision. */
        .growth-page .insight-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: stretch;
          gap: 16px;
        }

        .growth-page .insight-list article {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 0;
          height: 100%;
          padding: clamp(18px, 2.5vw, 26px);
          border-radius: 8px;
        }

        .growth-page .insight-list article > span {
          line-height: 1.6;
        }

        .growth-page .insight-list h4 {
          margin: 13px 0 10px;
          font-size: 19px;
          line-height: 1.35;
        }

        .growth-page .insight-list p {
          margin: 0 0 14px;
          line-height: 1.8;
        }

        .growth-page .insight-list small {
          display: block;
          margin-top: auto;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .growth-page .method-note {
          margin: 24px 0 0;
          line-height: 1.8;
          border-radius: 0 6px 6px 0;
        }

        .growth-page .empty-state {
          margin: 24px auto;
          padding: clamp(24px, 4vw, 42px) 20px;
        }

        .growth-page .empty-state h3 {
          margin: 14px 0 10px;
          line-height: 1.3;
        }

        .growth-page .empty-state p {
          margin: 0;
        }

        /* Coverage and principles. */
        .growth-page .coverage-panel {
          margin-top: 26px;
          padding: clamp(20px, 3vw, 30px);
          border-radius: 9px;
        }

        .growth-page .coverage-panel h3 {
          margin: 12px 0 22px;
          line-height: 1.3;
        }

        .growth-page .coverage-columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .growth-page .coverage-columns div {
          min-width: 0;
          padding: 20px;
          border-radius: 7px;
        }

        .growth-page .coverage-columns strong {
          line-height: 1.8;
        }

        .growth-page .coverage-panel > p {
          margin: 18px 0 0;
        }

        .growth-page .principle-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .growth-page .principle-card {
          min-width: 0;
          min-height: 0;
          padding: 22px 14px;
        }

        .growth-page .principle-card h3 {
          margin: 16px 0 9px;
          line-height: 1.35;
        }

        .growth-page .principle-card p {
          margin: 0;
          line-height: 1.8;
        }

        .growth-page .growth-footer {
          width: 100%;
          padding: clamp(58px, 7vw, 82px) 24px 28px;
        }

        .growth-page .growth-footer h2 {
          margin: 20px 0;
          font-size: clamp(30px, 5vw, 56px);
          line-height: 1.2;
        }

        .growth-page .growth-footer p {
          max-width: 720px;
          margin: 48px 0 12px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        /* LAPTOP / TABLET */
        @media (max-width: 1100px) {
          .growth-page .hero {
            grid-template-columns: minmax(0, 1fr);
            gap: 38px;
          }

          .growth-page .hero-copy {
            max-width: 800px;
          }

          .growth-page .hero-art {
            min-height: 280px;
          }

          .growth-page .dimension-grid,
          .growth-page .principle-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .growth-page .dimension-card {
            min-height: 250px;
          }
        }

        @media (max-width: 760px) {
          .growth-page .section {
            width: calc(100% - 40px);
            padding-block: 64px;
          }

          .growth-page .hero {
            padding: 64px 24px;
          }

          .growth-page .hero h1 {
            font-size: clamp(38px, 8vw, 60px);
          }

          .growth-page .metric-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .growth-page .insight-list {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        /* MOBILE */
        @media (max-width: 560px) {
          .growth-page .section {
            width: calc(100% - 32px);
            padding-block: 54px;
          }

          .growth-page .hero {
            padding: 56px 20px;
            gap: 30px;
          }

          .growth-page .eyebrow,
          .growth-page .hero-kicker {
            font-size: 9px;
            letter-spacing: 0.14em;
            line-height: 1.7;
          }

          .growth-page .hero-kicker {
            margin-top: 30px;
          }

          .growth-page .hero h1 {
            gap: 3px;
            margin: 20px 0;
            font-size: clamp(34px, 8.6vw, 48px);
            line-height: 1.13;
          }

          .growth-page .hero h1 span,
          .growth-page .hero h1 em {
            white-space: normal;
          }

          .growth-page .hero-copy > p {
            font-size: 13px;
            line-height: 1.85;
          }

          .growth-page .hero-art {
            min-height: 220px;
          }

          .growth-page .hero-monogram {
            font-size: 76px;
          }

          .growth-page .art-top {
            top: 16px;
            left: 16px;
          }

          .growth-page .art-bottom {
            bottom: 16px;
            left: 16px;
          }

          .growth-page .art-side {
            right: 12px;
          }

          .growth-page .section-heading {
            gap: 10px;
            margin-bottom: 28px;
          }

          .growth-page .section-heading h2,
          .growth-page .dimension-heading h2 {
            font-size: clamp(30px, 8vw, 40px);
            line-height: 1.18;
          }

          .growth-page .section-heading > p {
            font-size: 13px;
          }

          .growth-page .player-search {
            padding: 18px;
            margin-bottom: 32px;
          }

          .growth-page .search-row {
            grid-template-columns: minmax(0, 1fr);
          }

          .growth-page .search-row button {
            min-height: 50px;
          }

          .growth-page .player-loaded {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
            padding: 19px;
            margin-bottom: 34px;
          }

          .growth-page .format-heading {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }

          .growth-page .format-selector {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .growth-page .format-button {
            width: 100%;
            padding-inline: 10px;
          }

          .growth-page .context-strip {
            margin-bottom: 58px;
            padding: 18px;
          }

          .growth-page .dimension-heading {
            grid-template-columns: minmax(0, 1fr);
            align-items: start;
            row-gap: 12px;
            margin-bottom: 22px;
          }

          .growth-page .dimension-heading > .eyebrow {
            grid-column: auto;
          }

          .growth-page .dimension-hint {
            justify-self: start;
            padding: 0;
          }

          .growth-page .dimension-grid,
          .growth-page .insight-list,
          .growth-page .coverage-columns,
          .growth-page .principle-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .growth-page .dimension-card {
            min-height: 0;
            padding: 21px;
          }

          .growth-page .dimension-eyebrow {
            margin-top: 22px;
          }

          .growth-page .dimension-card h3 {
            font-size: 21px;
          }

          .growth-page .analysis-panel {
            margin-top: 22px;
            padding: 22px 16px;
          }

          .growth-page .analysis-heading {
            margin-bottom: 24px;
          }

          .growth-page .analysis-heading h3 {
            font-size: 26px;
          }

          .growth-page .metric-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .growth-page .metric-card {
            min-height: 116px;
            padding: 15px;
            gap: 12px;
          }

          .growth-page .metric-card span {
            font-size: 9px;
            min-height: 0;
          }

          .growth-page .metric-card strong {
            font-size: clamp(24px, 7vw, 30px);
          }

          .growth-page .table-wrap table {
            min-width: 700px;
          }

          .growth-page .table-wrap th,
          .growth-page .table-wrap td {
            padding: 14px 11px;
          }

          .growth-page .coverage-panel {
            padding: 19px;
          }

          .growth-page .principle-card {
            padding: 20px 4px;
          }

          .growth-page .growth-footer {
            padding: 58px 20px 24px;
          }

          .growth-page .growth-footer h2 {
            font-size: clamp(29px, 8vw, 40px);
          }

          .growth-page .growth-footer p {
            margin-top: 38px;
            font-size: 8px;
          }
        }

        @media (max-width: 360px) {
          .growth-page .metric-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .growth-page .hero h1 {
            font-size: 33px;
          }

          .growth-page .hero-art {
            min-height: 190px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .growth-page *,
          .growth-page *::before,
          .growth-page *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }


        /* PREMIUM INTERACTIVE HOVER CARDS — TCA SIGNATURE */
        .growth-page .dimension-card {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          transform: translate3d(0, 0, 0);
          transform-origin: center bottom;
          transition:
            transform 420ms cubic-bezier(.2,.8,.2,1),
            border-color 320ms ease,
            background 320ms ease,
            box-shadow 420ms cubic-bezier(.2,.8,.2,1);
          will-change: transform;
        }

        .growth-page .dimension-card::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: 0;
          background:
            radial-gradient(circle at 82% 12%, rgba(220,173,121,.22), transparent 42%),
            linear-gradient(145deg, rgba(31,74,108,.72), rgba(7,24,43,.18) 65%);
          transition: opacity 420ms ease;
        }

        .growth-page .dimension-card::after {
          content: "";
          position: absolute;
          top: 0;
          left: 18px;
          right: 18px;
          height: 2px;
          opacity: .35;
          transform: scaleX(.18);
          transform-origin: left center;
          background: linear-gradient(90deg, #dcad79, rgba(220,173,121,0));
          transition: transform 420ms ease, opacity 320ms ease;
          pointer-events: none;
        }

        .growth-page .dimension-card > * {
          position: relative;
          z-index: 1;
        }

        .growth-page .dimension-card .dimension-symbol {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform 420ms cubic-bezier(.2,.8,.2,1), text-shadow 320ms ease;
        }

        .growth-page .dimension-card .dimension-action {
          transition: letter-spacing 320ms ease, color 320ms ease;
        }

        .growth-page .metric-card {
          position: relative;
          overflow: hidden;
          transform: translate3d(0, 0, 0);
          transition:
            transform 360ms cubic-bezier(.2,.8,.2,1),
            border-color 300ms ease,
            box-shadow 360ms ease,
            background 300ms ease;
        }

        .growth-page .metric-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: radial-gradient(circle at 90% 0%, rgba(220,173,121,.16), transparent 55%);
          transition: opacity 360ms ease;
        }

        .growth-page .metric-card > * {
          position: relative;
          z-index: 1;
        }

        @media (hover: hover) and (pointer: fine) {
          .growth-page .dimension-card:hover {
            transform: translate3d(0, -10px, 0) scale(1.025);
            border-color: #dcad79;
            background: linear-gradient(145deg, #153d60 0%, #0b2038 72%);
            box-shadow:
              0 22px 48px rgba(0,0,0,.34),
              0 0 0 1px rgba(220,173,121,.28),
              0 0 30px rgba(220,173,121,.16);
          }

          .growth-page .dimension-card:hover::before {
            opacity: 1;
          }

          .growth-page .dimension-card:hover::after {
            opacity: 1;
            transform: scaleX(1);
          }

          .growth-page .dimension-card:hover .dimension-symbol {
            transform: translateY(-3px) rotate(-8deg) scale(1.16);
            text-shadow: 0 0 18px rgba(220,173,121,.58);
          }

          .growth-page .dimension-card:hover .dimension-action {
            letter-spacing: .2em;
            color: #f4d4ad;
          }

          .growth-page .metric-card:hover {
            transform: translate3d(0, -7px, 0) scale(1.015);
            border-color: #dcad79;
            background: linear-gradient(145deg, #0d2945, #07182b);
            box-shadow: 0 16px 34px rgba(0,0,0,.28), 0 0 22px rgba(220,173,121,.12);
          }

          .growth-page .metric-card:hover::before {
            opacity: 1;
          }
        }

        .growth-page .dimension-card:focus-visible {
          outline: 2px solid #dcad79;
          outline-offset: 4px;
          box-shadow: 0 0 0 5px rgba(220,173,121,.13);
        }

        @media (prefers-reduced-motion: reduce) {
          .growth-page .dimension-card,
          .growth-page .dimension-card::before,
          .growth-page .dimension-card::after,
          .growth-page .dimension-card .dimension-symbol,
          .growth-page .dimension-card .dimension-action,
          .growth-page .metric-card,
          .growth-page .metric-card::before {
            transition: none !important;
            transform: none !important;
          }
        }


        /* =========================================================
           TCA DATA READABILITY FIX — PLAYER VALUES MUST NOT CLUMP
           Keep every label/value pair visually distinct.
           ========================================================= */

        .growth-page .player-loaded {
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          column-gap: 28px;
          row-gap: 16px;
          padding: 26px clamp(20px, 3vw, 34px);
        }

        .growth-page .loaded-details {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          min-width: 0;
        }

        .growth-page .loaded-details .eyebrow {
          display: block;
          line-height: 1.7;
          white-space: normal;
        }

        .growth-page .loaded-details h3 {
          display: block;
          margin: 2px 0 !important;
          line-height: 1.25 !important;
          overflow-wrap: anywhere;
        }

        .growth-page .loaded-details p {
          display: block;
          margin: 0 !important;
          line-height: 1.8 !important;
          overflow-wrap: anywhere;
        }

        .growth-page .loaded-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          justify-self: end;
          max-width: 100%;
          padding: 10px 14px;
          border: 1px solid rgba(110, 166, 205, .35);
          border-radius: 4px;
          background: rgba(110, 166, 205, .08);
          line-height: 1.5;
          text-align: center;
        }

        .growth-page .analysis-panel {
          display: block;
          clear: both;
          isolation: isolate;
        }

        .growth-page .analysis-heading {
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
          gap: 12px !important;
          width: 100%;
          padding-bottom: 22px;
          border-bottom: 1px solid rgba(110, 166, 205, .18);
        }

        .growth-page .analysis-heading > * {
          display: block;
          width: 100%;
          margin-inline: 0 !important;
        }

        .growth-page .analysis-heading h3 {
          line-height: 1.25 !important;
          overflow-wrap: normal;
        }

        .growth-page .analysis-heading p {
          max-width: 760px;
          line-height: 1.85 !important;
        }

        /* Metrics are independent tiles, never inline text fragments. */
        .growth-page .metric-grid {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          align-items: stretch;
          gap: 16px !important;
          width: 100%;
          margin: 24px 0 30px;
        }

        .growth-page .metric-grid > .metric-card {
          position: relative;
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
          justify-content: space-between;
          gap: 18px !important;
          min-width: 0;
          min-height: 138px;
          padding: 22px !important;
          border: 1px solid rgba(110, 166, 205, .22);
          border-radius: 8px;
          background: linear-gradient(145deg, rgba(16, 39, 68, .96), rgba(7, 24, 43, .98));
          text-align: left;
          transition: transform .24s ease, border-color .24s ease, box-shadow .24s ease, background .24s ease;
        }

        .growth-page .metric-card > span {
          display: block !important;
          width: 100%;
          min-height: 0 !important;
          margin: 0;
          color: #a9bbcd;
          font-size: 10px !important;
          line-height: 1.75 !important;
          letter-spacing: .11em;
          text-transform: uppercase;
          white-space: normal;
          overflow-wrap: break-word;
        }

        .growth-page .metric-card > strong {
          display: block !important;
          width: 100%;
          margin: auto 0 0 !important;
          color: #f4e7d6;
          font-size: clamp(28px, 3vw, 38px) !important;
          font-weight: 700;
          line-height: 1.12 !important;
          letter-spacing: -.025em;
          font-variant-numeric: tabular-nums;
          overflow-wrap: normal;
        }

        .growth-page .metric-card:hover {
          transform: translateY(-5px);
          border-color: rgba(220, 173, 121, .85);
          box-shadow: 0 14px 30px rgba(0, 0, 0, .25), 0 0 18px rgba(220, 173, 121, .10);
        }

        /* Properly separated format table with predictable columns. */
        .growth-page .table-wrap {
          display: block !important;
          width: 100%;
          max-width: 100%;
          margin-top: 18px;
          overflow-x: auto !important;
          overflow-y: hidden;
          border: 1px solid #294563;
          border-radius: 8px;
          background: #07182b;
          -webkit-overflow-scrolling: touch;
        }

        .growth-page .table-wrap table {
          display: table !important;
          width: 100% !important;
          min-width: 720px !important;
          table-layout: fixed !important;
          border-collapse: separate !important;
          border-spacing: 0 !important;
        }

        .growth-page .table-wrap thead {
          display: table-header-group !important;
        }

        .growth-page .table-wrap tbody {
          display: table-row-group !important;
        }

        .growth-page .table-wrap tr {
          display: table-row !important;
        }

        .growth-page .table-wrap th,
        .growth-page .table-wrap td {
          display: table-cell !important;
          width: 16.666% !important;
          min-width: 110px;
          padding: 17px 14px !important;
          border: 0;
          border-bottom: 1px solid rgba(110, 166, 205, .17);
          font-size: 12px !important;
          line-height: 1.55 !important;
          text-align: center;
          vertical-align: middle;
          white-space: nowrap !important;
          overflow: visible;
          text-overflow: clip;
        }

        .growth-page .table-wrap th {
          color: #dcad79;
          background: #102744;
          font-size: 10px !important;
          font-weight: 700;
          letter-spacing: .08em;
        }

        .growth-page .table-wrap td {
          color: #e4edf5;
          font-variant-numeric: tabular-nums;
        }

        .growth-page .table-wrap tbody tr:nth-child(even) td {
          background: rgba(16, 39, 68, .42);
        }

        .growth-page .table-wrap tbody tr:hover td {
          background: rgba(220, 173, 121, .07);
        }

        .growth-page .table-wrap th:first-child,
        .growth-page .table-wrap td:first-child {
          text-align: left;
          padding-left: 22px !important;
          color: #f4e7d6;
          font-weight: 700;
        }

        .growth-page .table-wrap tbody tr:last-child td {
          border-bottom: 0;
        }

        .growth-page .subheading {
          display: block;
          margin: 36px 0 14px !important;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(110, 166, 205, .18);
          line-height: 1.6 !important;
        }

        .growth-page .coverage-columns {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px !important;
        }

        .growth-page .coverage-columns > div {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
          padding: 22px !important;
        }

        .growth-page .coverage-columns span,
        .growth-page .coverage-columns strong {
          display: block !important;
          width: 100%;
          margin: 0 !important;
          line-height: 1.75 !important;
        }

        .growth-page .insight-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-top: 24px;
        }

        .growth-page .insight-list article {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
          min-height: 0;
          padding: 22px;
          border: 1px solid rgba(110, 166, 205, .2);
          border-radius: 7px;
          background: rgba(11, 32, 56, .62);
        }

        .growth-page .insight-list article > span,
        .growth-page .insight-list article > h4,
        .growth-page .insight-list article > p {
          display: block;
          width: 100%;
          margin: 0 !important;
          line-height: 1.8 !important;
        }

        @media (min-width: 1100px) {
          .growth-page .metric-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 760px) {
          .growth-page .player-loaded {
            grid-template-columns: minmax(0, 1fr);
          }

          .growth-page .loaded-mark {
            justify-self: start;
          }

          .growth-page .metric-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }

          .growth-page .insight-list {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 480px) {
          .growth-page .metric-grid,
          .growth-page .coverage-columns {
            grid-template-columns: minmax(0, 1fr) !important;
          }

          .growth-page .metric-grid > .metric-card {
            min-height: 118px;
          }

          .growth-page .table-wrap table {
            min-width: 720px !important;
          }

          .growth-page .analysis-panel {
            padding: 20px 16px !important;
          }

          .growth-page .loaded-details p {
            font-size: 11px;
          }
        }



        /* =========================================================
           TCA PLAYER GROWTH — FINAL PRESENTATION LAYER
           Scoped to this page. No data, API, or interaction changes.
        ========================================================= */
        .growth-page {
          --gr-bg: #0A1931;
          --gr-panel: #102744;
          --gr-card: #142F50;
          --gr-gold: #D2B48C;
          --gr-gold-light: #DCAD79;
          --gr-blue: #6EA6CD;
          --gr-blue-light: #B3CFE5;
          --gr-cream: #F4E7D6;
          --gr-muted: #91A5B9;
          --gr-border: rgba(195, 211, 224, .13);
          background: var(--gr-bg) !important;
          color: var(--gr-cream);
        }

        .growth-page .section-heading,
        .growth-page .dimension-heading,
        .growth-page .format-heading,
        .growth-page .analysis-heading {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          margin: 0 0 28px;
        }

        .growth-page .section-heading h2,
        .growth-page .dimension-heading h2,
        .growth-page .analysis-heading h3,
        .growth-page .format-heading h3,
        .growth-page .coverage-panel h3 {
          display: block;
          width: 100%;
          margin: 0;
          color: var(--gr-cream);
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 400;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .growth-page .section-heading > p,
        .growth-page .analysis-heading > p {
          display: block;
          width: 100%;
          margin: 0;
          color: var(--gr-muted);
          font-size: 14px;
          line-height: 1.85;
        }

        .growth-page .player-search {
          width: 100%;
          margin: 0 0 34px;
          padding: clamp(20px, 3vw, 30px);
          border: 1px solid var(--gr-border);
          border-radius: 10px;
          background: linear-gradient(145deg, #102744, #0D213B);
        }

        .growth-page .player-search label {
          display: block;
          margin: 0 0 12px;
          color: var(--gr-gold);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .16em;
          line-height: 1.6;
        }

        .growth-page .search-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
          align-items: stretch;
        }

        .growth-page .search-row input {
          width: 100%;
          min-width: 0;
          min-height: 54px;
          padding: 14px 16px;
          border: 1px solid rgba(179, 207, 229, .24);
          border-radius: 6px;
          outline: none;
          background: #0A1931;
          color: var(--gr-cream);
          font: inherit;
          line-height: 1.5;
        }

        .growth-page .search-row input:focus {
          border-color: var(--gr-gold);
          box-shadow: 0 0 0 3px rgba(210, 180, 140, .12);
        }

        .growth-page .search-row button {
          min-height: 54px;
          padding: 13px 20px;
          border: 1px solid var(--gr-gold);
          border-radius: 6px;
          background: var(--gr-gold);
          color: #0A1931;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .1em;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
        }

        .growth-page .search-row button:hover:not(:disabled) {
          transform: translateY(-2px);
          background: #E8D5B5;
        }

        .growth-page .search-row button:disabled {
          opacity: .65;
          cursor: wait;
        }

        .growth-page .helper,
        .growth-page .error-message {
          margin: 12px 0 0;
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .growth-page .format-heading {
          flex-direction: row;
          justify-content: space-between;
          align-items: flex-end;
          margin: 0 0 18px;
        }

        .growth-page .format-heading h3 {
          margin-top: 8px;
          font-size: clamp(21px, 2.4vw, 27px);
        }

        .growth-page .format-selector {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 0 0 22px;
        }

        .growth-page .format-button {
          min-height: 42px;
          padding: 10px 16px;
          border: 1px solid var(--gr-border);
          border-radius: 999px;
          background: #102744;
          color: var(--gr-blue-light);
          cursor: pointer;
          transition: background .2s ease, border-color .2s ease, color .2s ease;
        }

        .growth-page .format-button:hover,
        .growth-page .format-button.active {
          border-color: var(--gr-gold);
          background: rgba(210, 180, 140, .13);
          color: var(--gr-gold);
        }

        .growth-page .context-strip {
          display: grid;
          gap: 8px;
          margin: 0 0 58px;
          padding: 20px 24px;
          border-left: 2px solid var(--gr-gold);
          background: rgba(16, 39, 68, .72);
        }

        .growth-page .context-strip > span {
          color: var(--gr-muted);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .16em;
        }

        .growth-page .context-strip strong {
          color: var(--gr-gold);
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
        }

        .growth-page .context-strip p {
          margin: 0;
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .growth-page .dimension-heading {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          column-gap: 20px;
          row-gap: 12px;
        }

        .growth-page .dimension-heading > .eyebrow {
          grid-column: 1 / -1;
        }

        .growth-page .dimension-heading h2 {
          font-size: clamp(30px, 4vw, 48px);
        }

        .growth-page .dimension-hint {
          align-self: end;
          color: var(--gr-muted);
          font-size: 9px;
          letter-spacing: .12em;
        }

        .growth-page .dimension-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
        }

        .growth-page .dimension-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 260px;
          padding: 22px;
          border: 1px solid var(--gr-border);
          border-top: 2px solid rgba(110, 166, 205, .55);
          border-radius: 8px;
          background: linear-gradient(150deg, #142F50, #102744);
          color: var(--gr-cream);
          text-align: left;
          white-space: normal;
          cursor: pointer;
          transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease, background .22s ease;
        }

        .growth-page .dimension-card:hover {
          transform: translateY(-4px);
          border-color: rgba(210, 180, 140, .6);
          box-shadow: 0 14px 32px rgba(0, 0, 0, .2);
        }

        .growth-page .dimension-card.selected {
          border-color: rgba(210, 180, 140, .75);
          border-top-color: var(--gr-gold);
          background: linear-gradient(150deg, #1A3D63, #102744);
          box-shadow: inset 0 0 0 1px rgba(210, 180, 140, .14), 0 12px 28px rgba(0, 0, 0, .18);
        }

        .growth-page .dimension-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          gap: 10px;
          color: var(--gr-blue-light);
          font-size: 10px;
          letter-spacing: .08em;
        }

        .growth-page .dimension-symbol {
          color: var(--gr-gold);
          font-size: 22px;
        }

        .growth-page .dimension-eyebrow {
          display: block;
          margin-top: 28px;
          color: var(--gr-gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .13em;
          line-height: 1.7;
        }

        .growth-page .dimension-card h3 {
          margin: 12px 0 8px;
          font: 400 clamp(19px, 1.8vw, 23px)/1.3 Georgia, "Times New Roman", serif;
        }

        .growth-page .dimension-card p {
          margin: 0;
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .growth-page .dimension-action {
          display: block;
          margin-top: auto;
          padding-top: 22px;
          color: var(--gr-blue-light);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .12em;
        }

        .growth-page .analysis-panel {
          width: 100%;
          min-width: 0;
          margin: 28px 0 0;
          padding: clamp(22px, 3.5vw, 38px);
          border: 1px solid var(--gr-border);
          border-radius: 10px;
          background: linear-gradient(145deg, #102744, #0D213B);
          animation: gr-panel-in .42s ease both;
        }

        @keyframes gr-panel-in {
          from { opacity: 0; transform: translateY(9px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .growth-page .analysis-heading {
          gap: 12px;
          padding-bottom: 22px;
          border-bottom: 1px solid var(--gr-border);
          margin-bottom: 26px;
        }

        .growth-page .analysis-heading h3 {
          font-size: clamp(25px, 3vw, 34px);
        }

        .growth-page .eyebrow {
          color: var(--gr-gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .15em;
          line-height: 1.7;
        }

        .growth-page .metric-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          width: 100%;
          margin: 22px 0 28px;
        }

        .growth-page .metric-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          gap: 12px;
          min-width: 0;
          min-height: 150px;
          padding: 20px;
          overflow: hidden;
          border: 1px solid var(--gr-border);
          border-radius: 8px;
          background: #0B2038;
          transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
        }

        .growth-page .metric-card::before {
          position: absolute;
          inset: 0 0 auto;
          height: 2px;
          background: linear-gradient(90deg, var(--gr-gold), var(--gr-blue));
          content: "";
        }

        .growth-page .metric-card:hover {
          transform: translateY(-4px);
          border-color: rgba(210, 180, 140, .48);
          box-shadow: 0 12px 26px rgba(0, 0, 0, .2);
        }

        .growth-page .metric-card > span {
          display: block;
          width: 100%;
          min-height: 0;
          margin: 0;
          color: var(--gr-muted);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .13em;
          line-height: 1.6;
          text-transform: uppercase;
        }

        .growth-page .metric-card > strong {
          display: block;
          width: 100%;
          margin: 0;
          color: var(--gr-gold-light);
          font: 300 clamp(29px, 3vw, 39px)/1.15 Georgia, "Times New Roman", serif;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .growth-page .metric-card::after {
          display: block;
          margin-top: auto;
          color: #71879D;
          content: "AVAILABLE CAREER RECORD";
          font-size: 8px;
          font-weight: 600;
          letter-spacing: .11em;
          line-height: 1.5;
        }

        .growth-page .subheading {
          display: block;
          margin: 34px 0 14px;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--gr-border);
          color: var(--gr-gold);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .14em;
          line-height: 1.7;
          text-transform: uppercase;
        }

        .growth-page .table-wrap {
          display: block;
          width: 100%;
          max-width: 100%;
          margin-top: 16px;
          overflow-x: auto;
          overflow-y: hidden;
          border: 1px solid var(--gr-border);
          border-radius: 8px;
          background: #0B2038;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
        }

        .growth-page .table-wrap table {
          display: table;
          width: 100%;
          min-width: 760px;
          border-collapse: collapse;
          table-layout: fixed;
        }

        .growth-page .table-wrap th,
        .growth-page .table-wrap td {
          padding: 16px 14px;
          border-bottom: 1px solid rgba(195, 211, 224, .1);
          color: var(--gr-cream);
          font-size: 12px;
          line-height: 1.6;
          white-space: nowrap;
          vertical-align: middle;
        }

        .growth-page .table-wrap th {
          background: #142F50;
          color: var(--gr-muted);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .12em;
          text-align: right;
          text-transform: uppercase;
        }

        .growth-page .table-wrap td {
          font-variant-numeric: tabular-nums;
          text-align: right;
        }

        .growth-page .table-wrap th:first-child,
        .growth-page .table-wrap td:first-child {
          width: 19%;
          text-align: left;
        }

        .growth-page .table-wrap tbody tr:hover td {
          background: rgba(110, 166, 205, .07);
        }

        .growth-page .table-wrap tbody tr:last-child td {
          border-bottom: 0;
        }

        .growth-page .format-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 48px;
          padding: 5px 9px;
          border: 1px solid rgba(210, 180, 140, .3);
          border-radius: 999px;
          background: rgba(210, 180, 140, .09);
          color: var(--gr-gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
        }

        .growth-page .insight-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-top: 20px;
        }

        .growth-page .insight-list article {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
          min-height: 0;
          padding: 24px;
          border: 1px solid var(--gr-border);
          border-radius: 8px;
          background: #0B2038;
        }

        .growth-page .insight-list article > span {
          display: inline-flex;
          align-items: center;
          width: auto;
          max-width: 100%;
          padding: 5px 10px;
          border: 1px solid rgba(210, 180, 140, .28);
          border-radius: 999px;
          background: rgba(210, 180, 140, .08);
          color: var(--gr-gold);
          font-size: 8px;
          font-weight: 700;
          letter-spacing: .12em;
          line-height: 1.5;
        }

        .growth-page .insight-list h4 {
          margin: 3px 0 0;
          color: var(--gr-cream);
          font: 400 19px/1.4 Georgia, "Times New Roman", serif;
        }

        .growth-page .insight-list p {
          margin: 0;
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.85;
        }

        .growth-page .insight-list small {
          display: block;
          margin-top: auto;
          color: #91A5B9;
          font-size: 10px;
          line-height: 1.75;
        }

        .growth-page .method-note {
          margin: 22px 0 0;
          padding: 14px 18px;
          border-left: 2px solid var(--gr-blue);
          background: rgba(110, 166, 205, .06);
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.85;
        }

        .growth-page .coverage-panel {
          margin-top: 28px;
          padding: clamp(22px, 3vw, 32px);
          border: 1px solid var(--gr-border);
          border-radius: 10px;
          background: #102744;
        }

        .growth-page .coverage-panel h3 {
          margin: 10px 0 22px;
          font-size: clamp(22px, 2.5vw, 28px);
        }

        .growth-page .coverage-columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .growth-page .coverage-columns > div {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          min-width: 0;
          padding: 20px;
          border: 1px solid var(--gr-border);
          border-radius: 7px;
          background: #0B2038;
        }

        .growth-page .coverage-columns > div > span {
          color: var(--gr-muted);
          font-size: 10px;
          letter-spacing: .08em;
        }

        .growth-page .coverage-chip-list {
          display: flex !important;
          flex-wrap: wrap;
          gap: 8px;
          width: 100%;
          color: var(--gr-cream);
        }

        .growth-page .coverage-chip {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border: 1px solid rgba(110, 166, 205, .3);
          border-radius: 999px;
          background: rgba(110, 166, 205, .09);
          color: var(--gr-blue-light);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .08em;
        }

        .growth-page .coverage-empty {
          color: var(--gr-muted);
          font-size: 11px;
          font-weight: 400;
        }

        .growth-page .coverage-panel > p {
          margin: 18px 0 0;
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.85;
        }

        .growth-page .coverage-panel > .source-line {
          color: var(--gr-gold) !important;
          font-size: 9px !important;
          letter-spacing: .1em;
        }

        .growth-page .empty-note,
        .growth-page .empty-state p {
          color: var(--gr-muted);
          line-height: 1.85;
        }

        .growth-page .principle-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .growth-page .principle-card {
          min-width: 0;
          padding: 22px;
          border: 1px solid var(--gr-border);
          background: #102744;
        }

        .growth-page .principle-card h3 {
          color: var(--gr-cream);
          font: 400 20px/1.4 Georgia, "Times New Roman", serif;
        }

        .growth-page .principle-card p {
          color: var(--gr-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        @media (max-width: 900px) {
          .growth-page .metric-grid,
          .growth-page .dimension-grid,
          .growth-page .principle-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 600px) {
          .growth-page .search-row,
          .growth-page .metric-grid,
          .growth-page .dimension-grid,
          .growth-page .insight-list,
          .growth-page .coverage-columns,
          .growth-page .principle-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }

          .growth-page .search-row button {
            width: 100%;
          }

          .growth-page .format-heading {
            flex-direction: column;
            align-items: flex-start;
          }

          .growth-page .dimension-heading {
            grid-template-columns: minmax(0, 1fr);
          }

          .growth-page .dimension-hint {
            justify-self: start;
          }

          .growth-page .metric-card {
            min-height: 132px;
          }

          .growth-page .table-wrap table {
            min-width: 720px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .growth-page *,
          .growth-page *::before,
          .growth-page *::after {
            animation: none !important;
            scroll-behavior: auto !important;
            transition: none !important;
          }
        }

      `}</style>
    </main>
  );
}
  