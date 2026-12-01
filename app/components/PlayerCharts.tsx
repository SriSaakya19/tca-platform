"use client";

import { useMemo, useState } from "react";
import type {
  BattingRecord,
  BowlingRecord,
  CricketFormat,
  PlayerCareerStatistics,
} from "@/lib/statistics";

/* ============================================
   TCA VISUAL LAB
   Interactive SVG charts. No chart library needed.
   - Only real records are drawn.
   - Missing data is shown as "No record", never 0.
============================================ */

type Props = {
  playerName: string;
  career: PlayerCareerStatistics | null;
};

type Selection = CricketFormat | "ALL";

type Bat = Pick<
  BattingRecord,
  "runs" | "average" | "strike_rate" | "fours" | "sixes" | "innings" | "balls_faced"
>;

type Bowl = Pick<
  BowlingRecord,
  "wickets" | "average" | "economy" | "strike_rate" | "overs" | "runs_conceded" | "innings"
>;

const FORMATS: CricketFormat[] = ["TEST", "ODI", "T20I", "IPL"];

const LABEL: Record<CricketFormat, string> = {
  TEST: "Test",
  ODI: "ODI",
  T20I: "T20I",
  IPL: "IPL",
};

const COLOR: Record<CricketFormat, string> = {
  TEST: "#DCAD79",
  ODI: "#6EA6CD",
  T20I: "#8DC9A5",
  IPL: "#B9A2F0",
};

function fmt(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function whole(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function niceRange(values: number[], pad: number): [number, number] {
  const lo = Math.max(0, Math.floor((Math.min(...values) - pad) / 10) * 10);
  const hi = Math.ceil((Math.max(...values) + pad) / 10) * 10;
  return [lo, hi === lo ? lo + 10 : hi];
}

export default function PlayerCharts({ playerName, career }: Props) {
  const [selected, setSelected] = useState<Selection>("ALL");
  const [copied, setCopied] = useState(false);

  const battingByFormat = useMemo(
    () =>
      FORMATS.map((format) => ({
        format,
        record: career?.formats[format]?.batting ?? null,
      })),
    [career]
  );

  const bowlingByFormat = useMemo(
    () =>
      FORMATS.map((format) => ({
        format,
        record: career?.formats[format]?.bowling ?? null,
      })),
    [career]
  );

  if (!career) return null;

  const hasAny =
    battingByFormat.some((item) => item.record) ||
    bowlingByFormat.some((item) => item.record);

  if (!hasAny) return null;

  const selBat: Bat | null =
    selected === "ALL" ? career.batting : career.formats[selected]?.batting ?? null;

  const selBowl: Bowl | null =
    selected === "ALL" ? career.bowling : career.formats[selected]?.bowling ?? null;

  /* ---------- Chart 1: runs share ---------- */
  const runRows = battingByFormat.filter(
    (item): item is { format: CricketFormat; record: BattingRecord } =>
      item.record !== null
  );
  const maxRuns = Math.max(1, ...runRows.map((item) => item.record.runs));

  /* ---------- Chart 2: impact map (strike rate vs average) ---------- */
  const points = runRows.filter(
    (item) => item.record.average !== null && item.record.strike_rate !== null
  );

  const W = 520;
  const H = 300;
  const M = { top: 20, right: 24, bottom: 44, left: 52 };
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;

  const [xLo, xHi] =
    points.length > 0
      ? niceRange(points.map((p) => p.record.strike_rate as number), 10)
      : [0, 100];
  const [yLo, yHi] =
    points.length > 0
      ? niceRange(points.map((p) => p.record.average as number), 5)
      : [0, 50];

  const sx = (value: number) => M.left + ((value - xLo) / (xHi - xLo)) * plotW;
  const sy = (value: number) => M.top + plotH - ((value - yLo) / (yHi - yLo)) * plotH;

  const ticks = (lo: number, hi: number) =>
    [0, 1, 2, 3, 4].map((i) => lo + ((hi - lo) * i) / 4);

  /* ---------- Chart 3: bowling ---------- */
  const bowlRows = bowlingByFormat.filter(
    (item): item is { format: CricketFormat; record: BowlingRecord } =>
      item.record !== null
  );
  const maxWickets = Math.max(1, ...bowlRows.map((item) => item.record.wickets));

  /* ---------- Chart 4: where runs come from ---------- */
  const fourRuns = selBat ? selBat.fours * 4 : 0;
  const sixRuns = selBat ? selBat.sixes * 6 : 0;
  const totalRuns = selBat ? Math.max(selBat.runs, fourRuns + sixRuns) : 0;
  const otherRuns = Math.max(0, totalRuns - fourRuns - sixRuns);

  const R = 54;
  const C = 2 * Math.PI * R;
  const segments =
    totalRuns > 0
      ? [
          { key: "Fours", value: fourRuns, color: "#DCAD79" },
          { key: "Sixes", value: sixRuns, color: "#6EA6CD" },
          { key: "Running & other", value: otherRuns, color: "#415F7C" },
        ]
      : [];

  let offset = 0;
  const arcs = segments.map((segment) => {
    const length = (segment.value / totalRuns) * C;
    const arc = { ...segment, length, offset };
    offset += length;
    return arc;
  });

  const boundaryShare =
    selBat && selBat.runs > 0
      ? Math.min(100, ((selBat.fours * 4 + selBat.sixes * 6) / selBat.runs) * 100)
      : null;

  /* ---------- Plain-language reading ---------- */
  const scope = selected === "ALL" ? "across the available formats" : `in ${LABEL[selected]}`;

  const plain: string[] = [];

  if (selBat) {
    if (selBat.strike_rate !== null) {
      plain.push(
        `Strike rate ${fmt(selBat.strike_rate, 1)}: about ${Math.round(selBat.strike_rate)} runs for every 100 balls ${scope}.`
      );
    }
    if (selBat.average !== null) {
      plain.push(
        `Batting average ${fmt(selBat.average, 1)}: ${playerName} scores about ${Math.round(selBat.average)} runs for each dismissal ${scope}.`
      );
    }
    if (boundaryShare !== null) {
      plain.push(
        `${Math.round(boundaryShare)}% of the runs ${scope} came from fours and sixes.`
      );
    }
  }

  if (selBowl) {
    if (selBowl.economy !== null) {
      plain.push(
        `Economy ${fmt(selBowl.economy, 2)}: about ${fmt(selBowl.economy, 1)} runs conceded per over ${scope}.`
      );
    }
    if (selBowl.strike_rate !== null) {
      plain.push(
        `Bowling strike rate ${fmt(selBowl.strike_rate, 1)}: a wicket roughly every ${Math.round(selBowl.strike_rate)} balls ${scope}.`
      );
    }
  }

  /* ---------- Sharing ---------- */
  const shareText = `${playerName} — career intelligence on The Cricket Alchemist`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function shareWhatsApp() {
    const url = `https://wa.me/?text=${encodeURIComponent(
      `${shareText}\n${window.location.href}`
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const choices: Selection[] = [
    "ALL",
    ...FORMATS.filter(
      (f) => career.formats[f]?.batting || career.formats[f]?.bowling
    ),
  ];

  return (
    <div className="tcv">
      <style>{css}</style>

      <div className="tcv-head">
        <div>
          <div className="tcv-eyebrow">TCA VISUAL LAB</div>
          <h3>See the career, not just the numbers.</h3>
          <p>Tap a format to explore. Every chart uses only verified records.</p>
        </div>

        <div className="tcv-share">
          <button type="button" onClick={copyLink}>
            {copied ? "Copied ✓" : "Copy link"}
          </button>
          <button type="button" onClick={shareWhatsApp}>
            Share on WhatsApp
          </button>
        </div>
      </div>

      <div className="tcv-pills" role="group" aria-label="Choose format">
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={selected === choice}
            className={selected === choice ? "active" : ""}
            onClick={() => setSelected(choice)}
          >
            {choice === "ALL" ? "All formats" : LABEL[choice]}
          </button>
        ))}
      </div>

      <div className="tcv-grid">
        {/* Impact map */}
        <section className="tcv-card tcv-wide">
          <div className="tcv-card-title">
            <span>IMPACT MAP</span>
            <h4>Speed vs. consistency</h4>
          </div>

          {points.length > 0 ? (
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Strike rate versus batting average by format">
              {ticks(yLo, yHi).map((t) => (
                <g key={`y${t}`}>
                  <line x1={M.left} x2={W - M.right} y1={sy(t)} y2={sy(t)} className="grid" />
                  <text x={M.left - 8} y={sy(t) + 4} textAnchor="end" className="tick">
                    {Math.round(t)}
                  </text>
                </g>
              ))}
              {ticks(xLo, xHi).map((t) => (
                <text key={`x${t}`} x={sx(t)} y={H - M.bottom + 18} textAnchor="middle" className="tick">
                  {Math.round(t)}
                </text>
              ))}
              <text x={M.left + plotW / 2} y={H - 6} textAnchor="middle" className="axis">
                Strike rate (runs per 100 balls) →
              </text>
              <text transform={`translate(14 ${M.top + plotH / 2}) rotate(-90)`} textAnchor="middle" className="axis">
                Batting average →
              </text>

              {points.map(({ format, record }) => {
                const r = 9 + 17 * Math.sqrt(record.runs / maxRuns);
                const active = selected === "ALL" || selected === format;
                return (
                  <g
                    key={format}
                    className="bubble"
                    tabIndex={0}
                    role="button"
                    aria-label={`${LABEL[format]}: strike rate ${fmt(record.strike_rate, 1)}, average ${fmt(record.average, 1)}`}
                    onClick={() => setSelected(format)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setSelected(format);
                    }}
                    opacity={active ? 1 : 0.28}
                  >
                    <circle
                      cx={sx(record.strike_rate as number)}
                      cy={sy(record.average as number)}
                      r={r}
                      fill={COLOR[format]}
                      fillOpacity={0.82}
                      stroke="#F4E7D6"
                      strokeOpacity={selected === format ? 1 : 0.35}
                      strokeWidth={selected === format ? 2 : 1}
                    />
                    <text
                      x={sx(record.strike_rate as number)}
                      y={sy(record.average as number) - r - 6}
                      textAnchor="middle"
                      className="point-label"
                    >
                      {LABEL[format]}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="tcv-empty">No batting record with both average and strike rate.</div>
          )}

          <p className="tcv-note">Bigger bubble = more runs in that format. Top-right = fast and consistent.</p>
        </section>

        {/* Reading */}
        <section className="tcv-card">
          <div className="tcv-card-title">
            <span>IN SIMPLE WORDS</span>
            <h4>{selected === "ALL" ? "Career reading" : `${LABEL[selected]} reading`}</h4>
          </div>

          {plain.length > 0 ? (
            <ul className="tcv-plain">
              {plain.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <div className="tcv-empty">No record in this selection.</div>
          )}
        </section>

        {/* Runs by format */}
        <section className="tcv-card">
          <div className="tcv-card-title">
            <span>RUN PRODUCTION</span>
            <h4>Runs by format</h4>
          </div>

          {runRows.map(({ format, record }) => (
            <button
              type="button"
              key={format}
              className={`tcv-bar ${selected === format ? "on" : ""}`}
              onClick={() => setSelected(format)}
            >
              <span>{LABEL[format]}</span>
              <div className="track">
                <div
                  className="fill"
                  style={{ width: `${(record.runs / maxRuns) * 100}%`, background: COLOR[format] }}
                />
              </div>
              <strong>{whole(record.runs)}</strong>
            </button>
          ))}

          {FORMATS.filter((f) => !career.formats[f]?.batting).map((f) => (
            <div key={f} className="tcv-missing">
              {LABEL[f]} — no batting record
            </div>
          ))}
        </section>

        {/* Donut */}
        <section className="tcv-card">
          <div className="tcv-card-title">
            <span>SCORING SOURCE</span>
            <h4>Where the runs come from</h4>
          </div>

          {arcs.length > 0 ? (
            <div className="tcv-donut">
              <svg viewBox="0 0 140 140" role="img" aria-label="Runs from fours, sixes and other">
                <g transform="rotate(-90 70 70)">
                  {arcs.map((arc) => (
                    <circle
                      key={arc.key}
                      cx="70"
                      cy="70"
                      r={R}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth="18"
                      strokeDasharray={`${arc.length} ${C - arc.length}`}
                      strokeDashoffset={-arc.offset}
                    />
                  ))}
                </g>
                <text x="70" y="68" textAnchor="middle" className="donut-big">
                  {boundaryShare === null ? "—" : `${Math.round(boundaryShare)}%`}
                </text>
                <text x="70" y="84" textAnchor="middle" className="donut-small">
                  from boundaries
                </text>
              </svg>

              <ul className="tcv-legend">
                {arcs.map((arc) => (
                  <li key={arc.key}>
                    <i style={{ background: arc.color }} />
                    <span>{arc.key}</span>
                    <strong>{whole(arc.value)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="tcv-empty">No batting record in this selection.</div>
          )}
        </section>

        {/* Bowling */}
        <section className="tcv-card tcv-wide">
          <div className="tcv-card-title">
            <span>WICKET CONTRIBUTION</span>
            <h4>Wickets and economy by format</h4>
          </div>

          {bowlRows.length > 0 ? (
            bowlRows.map(({ format, record }) => (
              <button
                type="button"
                key={format}
                className={`tcv-bar ${selected === format ? "on" : ""}`}
                onClick={() => setSelected(format)}
              >
                <span>{LABEL[format]}</span>
                <div className="track">
                  <div
                    className="fill"
                    style={{ width: `${(record.wickets / maxWickets) * 100}%`, background: COLOR[format] }}
                  />
                </div>
                <strong>
                  {whole(record.wickets)} wkts · econ {fmt(record.economy, 2)}
                </strong>
              </button>
            ))
          ) : (
            <div className="tcv-empty">No bowling records found for this player.</div>
          )}

          <p className="tcv-note">
            A dash (—) means the value cannot be calculated from the data, for example an average with zero wickets.
          </p>
        </section>
      </div>
    </div>
  );
}

const css = `
.tcv { margin-top: 28px; color: #F4E7D6; }
.tcv * { box-sizing: border-box; }
.tcv-head { display:flex; justify-content:space-between; align-items:flex-end; gap:18px; flex-wrap:wrap; }
.tcv-eyebrow { color:#DCAD79; font-size:10px; font-weight:800; letter-spacing:2.2px; margin-bottom:10px; }
.tcv-head h3 { margin:0; font-family: Georgia, serif; font-weight:400; font-size:clamp(22px,3.4vw,32px); }
.tcv-head p { margin:8px 0 0; color:#91A5B9; font-size:12px; }
.tcv-share { display:flex; gap:8px; flex-wrap:wrap; }
.tcv-share button, .tcv-pills button {
  cursor:pointer; font:inherit; font-size:11px; font-weight:700; color:#C3D3E0;
  background:rgba(255,255,255,.03); border:1px solid rgba(195,211,224,.2);
  border-radius:9px; padding:10px 14px; transition:.2s ease;
}
.tcv-share button:hover, .tcv-pills button:hover { border-color:#DCAD79; color:#F4E7D6; }
.tcv-pills { display:flex; flex-wrap:wrap; gap:8px; margin:22px 0 18px; }
.tcv-pills button.active { background:#DCAD79; color:#07182D; border-color:#DCAD79; }
.tcv-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
.tcv-card { min-width:0; padding:20px; border:1px solid rgba(195,211,224,.13); border-radius:16px;
  background:linear-gradient(145deg, rgba(16,43,73,.88), rgba(9,30,53,.9)); }
.tcv-wide { grid-column:1 / -1; }
.tcv-card-title span { color:#DCAD79; font-size:9px; font-weight:800; letter-spacing:1.6px; }
.tcv-card-title h4 { margin:8px 0 16px; font-size:17px; color:#F4E7D6; font-weight:600; }
.tcv svg { width:100%; height:auto; display:block; }
.tcv .grid { stroke:rgba(195,211,224,.12); stroke-width:1; }
.tcv .tick { fill:#91A5B9; font-size:10px; }
.tcv .axis { fill:#C3D3E0; font-size:10px; letter-spacing:.4px; }
.tcv .point-label { fill:#F4E7D6; font-size:11px; font-weight:700; }
.tcv .bubble { cursor:pointer; outline:none; transition:opacity .25s ease; }
.tcv .bubble:focus-visible circle { stroke:#fff; stroke-width:3; }
.tcv-note { margin:12px 0 0; color:#91A5B9; font-size:10px; line-height:1.7; }
.tcv-plain { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
.tcv-plain li { padding:12px 14px; border-left:2px solid #DCAD79; background:rgba(220,173,121,.06);
  color:#C3D3E0; font-size:12px; line-height:1.7; border-radius:0 10px 10px 0; }
.tcv-bar { width:100%; display:grid; grid-template-columns:48px minmax(40px,1fr) auto; align-items:center; gap:12px;
  margin:10px 0; padding:8px 10px; text-align:left; font:inherit; color:#C3D3E0; cursor:pointer;
  background:transparent; border:1px solid transparent; border-radius:10px; transition:.2s ease; }
.tcv-bar:hover, .tcv-bar.on { border-color:rgba(220,173,121,.5); background:rgba(220,173,121,.05); }
.tcv-bar span { font-size:11px; font-weight:700; color:#91A5B9; }
.tcv-bar strong { font-size:11px; color:#F4E7D6; text-align:right; }
.tcv-bar .track { height:9px; border-radius:20px; background:rgba(195,211,224,.1); overflow:hidden; }
.tcv-bar .fill { height:100%; border-radius:20px; transition:width .5s ease; }
.tcv-missing { margin:8px 10px; color:#6F86A0; font-size:10px; letter-spacing:.4px; }
.tcv-donut { display:flex; align-items:center; gap:22px; flex-wrap:wrap; }
.tcv-donut svg { width:170px; flex-shrink:0; }
.tcv .donut-big { fill:#F0D6B5; font-size:20px; font-weight:800; }
.tcv .donut-small { fill:#91A5B9; font-size:7px; letter-spacing:.5px; }
.tcv-legend { list-style:none; margin:0; padding:0; flex:1; min-width:150px; display:flex; flex-direction:column; gap:10px; }
.tcv-legend li { display:flex; align-items:center; gap:9px; font-size:11px; color:#C3D3E0; }
.tcv-legend i { width:9px; height:9px; border-radius:50%; flex-shrink:0; }
.tcv-legend strong { margin-left:auto; color:#F4E7D6; }
.tcv-empty { padding:26px; text-align:center; color:#91A5B9; font-size:11px; border:1px dashed rgba(195,211,224,.22); border-radius:12px; }
@media (max-width: 760px) {
  .tcv-grid { grid-template-columns:1fr; }
  .tcv-card { padding:16px; }
  .tcv-bar { grid-template-columns:42px minmax(30px,1fr); }
  .tcv-bar strong { grid-column:1 / -1; text-align:left; }
}
@media (prefers-reduced-motion: reduce) {
  .tcv * { transition-duration:.01ms !important; }
}
`;