"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Database,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Format = "ALL" | "IPL" | "TEST" | "ODI" | "T20I";
type Gender = "male" | "female";
type Tab = "overview" | "batting" | "bowling" | "innings" | "seasons";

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
  dismissal_types: Record<string, number>;
};

type InningsRecord = {
  match_id: string;
  season: string;
  innings_number: number;
  team: string;
  runs: number;
  wickets: number;
  legal_balls: number;
  overs: number;
  extras: number;
};

type Summary = {
  matches: number;
  innings: number;
  deliveries: number;
  players: number;
  battingPlayers: number;
  bowlingPlayers: number;
  totalRuns: number;
  totalWickets: number;
};

type StatisticsData = {
  success: boolean;
  format: Format;
  gender: Gender;
  source: string;
  summary: Summary;
  seasons?: string[];
  batting: BattingRecord[];
  bowling: BowlingRecord[];
  innings: InningsRecord[];
  dataQuality: Record<string, unknown>;
};

const NAVY = "#0A1931";
const PANEL = "#102744";
const CHAMPAGNE = "#D2B48C";
const PALE = "#E8D5B5";
const BLUE = "#78A9D0";
const MUTED = "#91A5BA";

const numberFormat = new Intl.NumberFormat("en-IN");

function fmt(value: number | null | undefined) {
  return value == null ? "—" : numberFormat.format(value);
}

function rate(value: number | null | undefined) {
  return value == null ? "—" : value.toFixed(2);
}

function qualityValue(
  quality: Record<string, unknown>,
  ...keys: string[]
): number | string {
  for (const key of keys) {
    const value = quality[key];
    if (typeof value === "number" || typeof value === "string") {
      return value;
    }
  }
  return "—";
}

function formatLabel(format: Format) {
  if (format === "ALL") return "ALL FORMATS";
  return format === "TEST" ? "TEST CRICKET" : format;
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <Icon size={19} strokeWidth={1.6} />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function SortIcon({
  field,
  current,
  direction,
}: {
  field: string;
  current: string;
  direction: "asc" | "desc";
}) {
  if (field !== current) return null;
  return direction === "desc"
    ? <ArrowDown size={12} />
    : <ArrowUp size={12} />;
}

export default function StatisticsPage() {
  const [format, setFormat] = useState<Format>("IPL");
  const [gender, setGender] = useState<Gender>("male");
  const [data, setData] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [selectedSeason, setSelectedSeason] = useState("all");
  const [sortField, setSortField] = useState("runs");
  const [sortDirection, setSortDirection] =
    useState<"asc" | "desc">("desc");
  const [visibleCount, setVisibleCount] = useState(15);

  const loadStatistics = useCallback(async () => {
    let cancelled = false;

    try {
      setLoading(true);
      setError("");
      setData(null);

      const params = new URLSearchParams({
        format,
        gender,
      });

      const response = await fetch(
        `/api/statistics?${params.toString()}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.details || result.error ||
          `Statistics API returned ${response.status}`
        );
      }

      if (!cancelled) {
        setData(result as StatisticsData);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load cricket statistics."
        );
      }
    } finally {
      if (!cancelled) setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [format, gender]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");
        setData(null);

        const params = new URLSearchParams({ format, gender });
        const response = await fetch(
          `/api/statistics?${params.toString()}`,
          { cache: "no-store" }
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.details || result.error ||
            `Statistics API returned ${response.status}`
          );
        }

        if (active) setData(result as StatisticsData);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load cricket statistics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [format, gender]);

  const seasons = useMemo(
    () => [...(data?.seasons ?? [])].sort(
      (a, b) => Number(a.slice(0, 4)) - Number(b.slice(0, 4))
    ),
    [data]
  );

  const filteredBatting = useMemo(() => {
    if (!data) return [];

    const query = search.trim().toLowerCase();

    return [...data.batting]
      .filter((player) => player.player.toLowerCase().includes(query))
      .sort((a, b) => {
        const first = a[sortField as keyof BattingRecord];
        const second = b[sortField as keyof BattingRecord];
        const x = typeof first === "number" ? first : -Infinity;
        const y = typeof second === "number" ? second : -Infinity;
        return sortDirection === "desc" ? y - x : x - y;
      });
  }, [data, search, sortField, sortDirection]);

  const filteredBowling = useMemo(() => {
    if (!data) return [];

    const query = search.trim().toLowerCase();

    return [...data.bowling]
      .filter((player) => player.player.toLowerCase().includes(query))
      .sort((a, b) => {
        const first = a[sortField as keyof BowlingRecord];
        const second = b[sortField as keyof BowlingRecord];
        const x = typeof first === "number" ? first : -Infinity;
        const y = typeof second === "number" ? second : -Infinity;
        return sortDirection === "desc" ? y - x : x - y;
      });
  }, [data, search, sortField, sortDirection]);

  const filteredInnings = useMemo(() => {
    if (!data) return [];

    return selectedSeason === "all"
      ? data.innings
      : data.innings.filter((item) => item.season === selectedSeason);
  }, [data, selectedSeason]);

  const seasonSummary = useMemo(() => {
    const matches = new Set(filteredInnings.map((item) => item.match_id));

    return {
      matches: matches.size,
      innings: filteredInnings.length,
      runs: filteredInnings.reduce((sum, item) => sum + item.runs, 0),
      wickets: filteredInnings.reduce((sum, item) => sum + item.wickets, 0),
      extras: filteredInnings.reduce((sum, item) => sum + item.extras, 0),
    };
  }, [filteredInnings]);

  const topBatters = useMemo(
    () => data ? [...data.batting].sort((a, b) => b.runs - a.runs).slice(0, 8) : [],
    [data]
  );

  const topBowlers = useMemo(
    () => data ? [...data.bowling].sort((a, b) => b.wickets - a.wickets).slice(0, 8) : [],
    [data]
  );

  function selectFormat(next: Format) {
    setFormat(next);
    if (next === "IPL") setGender("male");
    setActiveTab("overview");
    setSearch("");
    setSelectedSeason("all");
    setVisibleCount(15);
    setSortField("runs");
    setSortDirection("desc");
  }

  function changeSort(field: string) {
    if (sortField === field) {
      setSortDirection((current) => current === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    setVisibleCount(15);
  }

  function switchTab(tab: Tab) {
    setActiveTab(tab);
    setSearch("");
    setVisibleCount(15);
    setSortField(tab === "bowling" ? "wickets" : "runs");
    setSortDirection("desc");
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "batting", label: "Batting" },
    { id: "bowling", label: "Bowling" },
    { id: "innings", label: "Innings" },
    ...(format === "IPL" ? [{ id: "seasons" as Tab, label: "Seasons" }] : []),
  ];

  if (loading) {
    return (
      <main className="statistics-page">
        <div className="loading-state">
          <Activity size={34} />
          <h2>Loading verified cricket data</h2>
          <p>Connecting to the TCA multi-format statistics engine...</p>
        </div>
        <StatisticsStyles />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="statistics-page">
        <div className="error-state">
          <Database size={32} />
          <h2>Statistics unavailable</h2>
          <p>{error || "No statistics data was returned."}</p>
          <button onClick={() => window.location.reload()}>Try again</button>
        </div>
        <StatisticsStyles />
      </main>
    );
  }

  const quality = data.dataQuality ?? {};
  const isIPL = format === "IPL";

  return (
    <main className="statistics-page">
      <div className="statistics-shell">
        <section className="statistics-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            TCA CRICKET INTELLIGENCE
            <span className="eyebrow-dot" />
            VERIFIED DATA
          </div>

          <div className="hero-content">
            <div>
              <p className="hero-kicker">THE DATA BEHIND THE GAME</p>
              <h1>
                {formatLabel(format)}
                <br />
                <span>Statistics.</span>
              </h1>
              <p className="hero-description">
                Explore verified cricket performance across Test, ODI, T20I and IPL, built from processed match records.
              </p>
              <div className="hero-source">
                <ShieldCheck size={16} />
                <span>{data.source}</span>
              </div>
            </div>

            <div className="hero-mark">
              <div className="hero-mark-inner">
                <BarChart3 size={57} strokeWidth={1} />
                <span>{format}</span>
                <small>DATA ARCHIVE</small>
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>{"MEN'S CRICKET"}</span>
            <span>INDEPENDENT CRICKET ANALYSIS</span>
          </div>
        </section>

        <section className="selector-section">
          <div className="selector-group">
            <span className="selector-label">CRICKET FORMAT</span>
            <div className="selector-options">
              {(["ALL", "IPL", "TEST", "ODI", "T20I"] as Format[]).map((item) => (
                <button
                  key={item}
                  className={`selector-button ${format === item ? "active" : ""}`}
                  onClick={() => selectFormat(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="statistics-content-section">
          <div className="tab-bar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? "selected" : ""}`}
                onClick={() => switchTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

        {activeTab === "overview" && (
          <div className="tab-content">
            <div className="overview-detail-grid">
              <div className="detail-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-kicker">BATTING LEADERS</span>
                    <h3>Most Runs</h3>
                  </div>
                  <button className="text-link" onClick={() => switchTab("batting")}>
                    View all <ArrowUp size={14} />
                  </button>
                </div>

                <div className="leader-list">
                  {topBatters.map((player, index) => (
                    <div className="leader-row" key={player.player_id}>
                      <span className="leader-rank">{String(index + 1).padStart(2, "0")}</span>
                      <div className="leader-main">
                        <div className="leader-name">{player.player}</div>
                        <div className="leader-track">
                          <div
                            className="leader-fill"
                            style={{
                              width: `${(player.runs / (topBatters[0]?.runs || 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                        <strong>{fmt(player.runs)}</strong>
                      </div>
                    ))}
                    {topBatters.length === 0 && <p className="empty-state">No batting records available.</p>}
                  </div>
                </div>

                <div className="detail-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-kicker">BOWLING LEADERS</span>
                      <h3>Most Wickets</h3>
                    </div>
                    <button className="text-link" onClick={() => switchTab("bowling")}>
                      View all <ArrowUp size={14} />
                    </button>
                  </div>
                  <div className="leader-list">
                    {topBowlers.map((player, index) => (
                      <div className="leader-row" key={player.player_id}>
                        <span className="leader-rank">{String(index + 1).padStart(2, "0")}</span>
                        <div className="leader-main">
                          <div className="leader-name">{player.player}</div>
                          <div className="leader-track">
                            <div className="leader-fill blue-fill" style={{ width: `${(player.wickets / (topBowlers[0]?.wickets || 1)) * 100}%` }} />
                          </div>
                        </div>
                        <strong>{fmt(player.wickets)}</strong>
                      </div>
                    ))}
                    {topBowlers.length === 0 && <p className="empty-state">No bowling records available.</p>}
                  </div>
                </div>
              </div>

              <div className="overview-bottom">
                <div className="mini-stat">
                  <span>BATTING RECORDS</span>
                  <strong>{fmt(data.summary.battingPlayers)}</strong>
                  <small>Players with batting records</small>
                </div>
                <div className="mini-stat">
                  <span>BOWLING RECORDS</span>
                  <strong>{fmt(data.summary.bowlingPlayers)}</strong>
                  <small>Players with bowling records</small>
                </div>
                <div className="mini-stat">
                  <span>WICKET EVENTS</span>
                  <strong>{fmt(data.summary.totalWickets)}</strong>
                  <small>Recorded dismissals</small>
                </div>
                <div className="mini-stat">
                  <span>DELIVERIES</span>
                  <strong>{fmt(data.summary.deliveries)}</strong>
                  <small>Reported delivery count</small>
                </div>
              </div>
            </div>
          )}

          {activeTab === "batting" && (
            <div className="tab-content">
              <div className="table-intro">
                <div>
                  <span className="panel-kicker">{format} CAREER RECORDS</span>
                  <h3>Batting Performance</h3>
                  <p>Career aggregates from the selected processed dataset.</p>
                </div>
                <div className="record-count">{fmt(filteredBatting.length)} players</div>
              </div>

              <div className="table-controls">
                <div className="search-box">
                  <Search size={17} />
                  <input value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(15); }} placeholder="Search a batter..." />
                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>PLAYER</th>
                      <th><button onClick={() => changeSort("matches")}>MATCHES</button></th>
                      <th><button onClick={() => changeSort("runs")}>RUNS <SortIcon field="runs" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("average")}>AVERAGE <SortIcon field="average" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("strike_rate")}>STRIKE RATE <SortIcon field="strike_rate" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("fours")}>4s</button></th>
                      <th><button onClick={() => changeSort("sixes")}>6s</button></th>
                      <th>BALLS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBatting.slice(0, visibleCount).map((player) => (
                      <tr key={player.player_id}>
                        <td className="player-cell">{player.player}</td>
                        <td>{fmt(player.matches)}</td>
                        <td className="highlight-cell">{fmt(player.runs)}</td>
                        <td>{rate(player.average)}</td>
                        <td>{rate(player.strike_rate)}</td>
                        <td>{fmt(player.fours)}</td>
                        <td>{fmt(player.sixes)}</td>
                        <td>{fmt(player.balls_faced)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredBatting.length === 0 && <p className="empty-state">No matching players found.</p>}
              </div>

              {visibleCount < filteredBatting.length && (
                <button className="load-more" onClick={() => setVisibleCount((count) => count + 15)}>Load more players</button>
              )}
              <p className="table-footnote">Average = runs divided by dismissals. Strike rate = runs per 100 balls faced. Undefined values are shown as —.</p>
            </div>
          )}

          {activeTab === "bowling" && (
            <div className="tab-content">
              <div className="table-intro">
                <div>
                  <span className="panel-kicker">{format} CAREER RECORDS</span>
                  <h3>Bowling Performance</h3>
                  <p>Career aggregates from the selected processed dataset.</p>
                </div>
                <div className="record-count">{fmt(filteredBowling.length)} players</div>
              </div>

              <div className="table-controls">
                <div className="search-box">
                  <Search size={17} />
                  <input value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(15); }} placeholder="Search a bowler..." />
                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>PLAYER</th>
                      <th><button onClick={() => changeSort("matches")}>MATCHES</button></th>
                      <th><button onClick={() => changeSort("wickets")}>WICKETS <SortIcon field="wickets" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("average")}>AVERAGE <SortIcon field="average" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("economy")}>ECONOMY <SortIcon field="economy" current={sortField} direction={sortDirection} /></button></th>
                      <th><button onClick={() => changeSort("strike_rate")}>STRIKE RATE <SortIcon field="strike_rate" current={sortField} direction={sortDirection} /></button></th>
                      <th>OVERS</th>
                      <th>RUNS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBowling.slice(0, visibleCount).map((player) => (
                      <tr key={player.player_id}>
                        <td className="player-cell">{player.player}</td>
                        <td>{fmt(player.matches)}</td>
                        <td className="highlight-cell">{fmt(player.wickets)}</td>
                        <td>{rate(player.average)}</td>
                        <td>{rate(player.economy)}</td>
                        <td>{rate(player.strike_rate)}</td>
                        <td>{player.overs.toFixed(1)}</td>
                        <td>{fmt(player.runs_conceded)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredBowling.length === 0 && <p className="empty-state">No matching players found.</p>}
              </div>

              {visibleCount < filteredBowling.length && (
                <button className="load-more" onClick={() => setVisibleCount((count) => count + 15)}>Load more players</button>
              )}
              <p className="table-footnote">Bowling average = runs conceded per credited wicket. Economy = runs conceded per six legal balls. Strike rate = legal balls per credited wicket. Undefined values are shown as —.</p>
            </div>
          )}

          {activeTab === "innings" && (
            <div className="tab-content">
              <div className="table-intro">
                <div>
                  <span className="panel-kicker">INNINGS-LEVEL DATA</span>
                  <h3>Innings Explorer</h3>
                  <p>Explore team innings totals from the selected format.</p>
                </div>
                <div className="record-count">{fmt(data.innings.length)} innings</div>
              </div>

              <div className="season-summary">
                <div><span>MATCHES</span><strong>{fmt(new Set(data.innings.map((x) => x.match_id)).size)}</strong></div>
                <div><span>INNINGS</span><strong>{fmt(data.innings.length)}</strong></div>
                <div><span>RUNS</span><strong>{fmt(data.innings.reduce((s, x) => s + x.runs, 0))}</strong></div>
                <div><span>WICKETS</span><strong>{fmt(data.innings.reduce((s, x) => s + x.wickets, 0))}</strong></div>
                <div><span>EXTRAS</span><strong>{fmt(data.innings.reduce((s, x) => s + x.extras, 0))}</strong></div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>SEASON / YEAR</th><th>MATCH ID</th><th>INNINGS</th><th>TEAM</th><th>RUNS</th><th>WICKETS</th><th>OVERS</th><th>EXTRAS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.innings.slice(0, visibleCount).map((item, index) => (
                      <tr key={`${item.match_id}-${item.innings_number}-${index}`}>
                        <td>{item.season || "—"}</td>
                        <td>{item.match_id}</td>
                        <td>{item.innings_number}</td>
                        <td className="player-cell">{item.team}</td>
                        <td className="highlight-cell">{fmt(item.runs)}</td>
                        <td>{fmt(item.wickets)}</td>
                        <td>{item.overs.toFixed(1)}</td>
                        <td>{fmt(item.extras)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.innings.length === 0 && <p className="empty-state">No innings records available.</p>}
              </div>

              {visibleCount < data.innings.length && (
                <button className="load-more" onClick={() => setVisibleCount((count) => count + 15)}>Load more innings</button>
              )}
            </div>
          )}

          {activeTab === "seasons" && isIPL && (
            <div className="tab-content">
              <div className="table-intro">
                <div>
                  <span className="panel-kicker">IPL INNINGS-LEVEL DATA</span>
                  <h3>Season Explorer</h3>
                  <p>Explore team innings totals by IPL season.</p>
                </div>
                <select className="season-select" value={selectedSeason} onChange={(e) => { setSelectedSeason(e.target.value); setVisibleCount(15); }}>
                  <option value="all">All seasons</option>
                  {seasons.map((season) => <option key={season} value={season}>{season}</option>)}
                </select>
              </div>

              <div className="season-summary">
                <div><span>MATCHES</span><strong>{fmt(seasonSummary.matches)}</strong></div>
                <div><span>INNINGS</span><strong>{fmt(seasonSummary.innings)}</strong></div>
                <div><span>RUNS</span><strong>{fmt(seasonSummary.runs)}</strong></div>
                <div><span>WICKETS</span><strong>{fmt(seasonSummary.wickets)}</strong></div>
                <div><span>EXTRAS</span><strong>{fmt(seasonSummary.extras)}</strong></div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr><th>SEASON</th><th>MATCH ID</th><th>INNINGS</th><th>TEAM</th><th>RUNS</th><th>WICKETS</th><th>OVERS</th><th>EXTRAS</th></tr>
                  </thead>
                  <tbody>
                    {filteredInnings.slice(0, visibleCount).map((item, index) => (
                      <tr key={`${item.match_id}-${item.innings_number}-${index}`}>
                        <td>{item.season}</td><td>{item.match_id}</td><td>{item.innings_number}</td><td className="player-cell">{item.team}</td><td className="highlight-cell">{fmt(item.runs)}</td><td>{fmt(item.wickets)}</td><td>{item.overs.toFixed(1)}</td><td>{fmt(item.extras)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredInnings.length === 0 && <p className="empty-state">No innings found for this season.</p>}
              </div>

              {visibleCount < filteredInnings.length && (
                <button className="load-more" onClick={() => setVisibleCount((count) => count + 15)}>Load more innings</button>
              )}
            </div>
          )}
        </section>

        <section className="quality-section">
          <div className="quality-heading">
            <div>
              <p className="section-kicker">TRUST THE PROCESS</p>
              <h2>Data Integrity</h2>
            </div>
            <div className="verified-label">
              <CheckCircle2 size={17} />
              DATASET LOADED
            </div>
          </div>

          <div className="quality-grid">
            <div className="quality-item">
              <span>Source files</span>
              <strong>{fmt(Number(quality.sourceFiles ?? quality.source_files ?? 0))}</strong>
            </div>
            <div className="quality-item">
              <span>Processed matches</span>
              <strong>{fmt(Number(quality.processedMatches ?? quality.successfully_processed_matches ?? quality.processed_matches ?? 0))}</strong>
            </div>
            <div className="quality-item">
              <span>Invalid matches</span>
              <strong>{fmt(Number(quality.invalid_matches ?? 0))}</strong>
            </div>
            <div className="quality-item">
              <span>Duplicate delivery keys</span>
              <strong>{fmt(Number(quality.duplicateDeliveryKeys ?? quality.duplicate_delivery_keys ?? 0))}</strong>
            </div>
            <div className="quality-item">
              <span>Unresolved player names</span>
              <strong>{fmt(Number(quality.unresolvedPlayerNames ?? 0))}</strong>
            </div>
          </div>

          <div className="quality-note">
            <ShieldCheck size={19} />
            <p>
              {isIPL
                ? "IPL statistics are derived from Cricsheet match data. Processed innings and player aggregates have passed internal reconciliation checks."
                : "International statistics are derived from verified processed men's cricket records for the selected format. Processed outputs have passed the TCA international reconciliation audit. Interpret comparisons within the context of each format."}
              {" "}Metric definitions and source limitations remain important when interpreting comparisons.
            </p>
          </div>
        </section>

        <footer className="statistics-footer">
          <div>
            <strong>THE CRICKET ALCHEMIST</strong>
            <span>CRICKET, UNDERSTOOD.</span>
          </div>
          <p>Evidence first. Context matters. Growth over labels.</p>
        </footer>
      </div>
      <StatisticsStyles />
    </main>
  );
}

function StatisticsStyles() {
  return (
    <style jsx global>{`
      .statistics-page {
        min-height: 100vh;
        background: ${NAVY};
        color: #f3eee5;
        padding: 54px 24px 70px;
      }
      .statistics-shell { max-width: 1240px; margin: 0 auto; }
      .statistics-hero {
        position: relative; overflow: hidden; padding: 38px 42px 24px;
        border: 1px solid rgba(210,180,140,.24);
        background: radial-gradient(circle at 85% 35%,rgba(74,127,167,.22),transparent 34%),linear-gradient(135deg,#102744,#0a1931 72%);
      }
      .eyebrow,.hero-kicker,.section-kicker,.panel-kicker {
        color:${CHAMPAGNE};font-size:10px;letter-spacing:2.2px;font-weight:700;
      }
      .eyebrow {display:flex;align-items:center;gap:12px;flex-wrap:wrap}
      .eyebrow-line {width:30px;height:1px;background:${CHAMPAGNE}}
      .eyebrow-dot {width:5px;height:5px;border-radius:50%;background:${CHAMPAGNE}}
      .hero-content {display:flex;justify-content:space-between;align-items:center;gap:30px;padding:60px 0 46px}
      .hero-kicker {margin:0 0 17px}
      .hero-content h1 {margin:0;font-family:Georgia,serif;font-size:clamp(48px,7vw,86px);line-height:.98;letter-spacing:-3px;font-weight:400;overflow-wrap:anywhere}
      .hero-content h1 span {color:${CHAMPAGNE};font-style:italic}
      .hero-description {max-width:560px;color:#b5c4d2;font-size:14px;line-height:1.9;margin:25px 0 22px}
      .hero-source {display:flex;align-items:center;gap:9px;color:${PALE};font-size:11px;overflow-wrap:anywhere}
      .hero-mark {width:220px;height:220px;flex-shrink:0;border:1px solid rgba(210,180,140,.25);border-radius:50%;display:grid;place-items:center}
      .hero-mark-inner {width:180px;height:180px;border:1px solid rgba(210,180,140,.45);border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;color:${CHAMPAGNE}}
      .hero-mark-inner span {font-family:Georgia,serif;font-size:29px;margin-top:8px}
      .hero-mark-inner small {font-size:8px;letter-spacing:2px;margin-top:4px}
      .hero-bottom {display:flex;justify-content:space-between;gap:12px;border-top:1px solid rgba(210,180,140,.2);padding-top:17px;color:${MUTED};font-size:9px;letter-spacing:1.8px}
      .selector-section {display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin:22px 0}
      .selector-group {display:flex;flex-direction:column;gap:10px}
      .selector-label {color:${MUTED};font-size:9px;letter-spacing:1.7px;font-weight:700}
      .selector-options {display:flex;gap:7px;flex-wrap:wrap}
      .selector-button {padding:11px 19px;border:1px solid rgba(210,180,140,.28);background:${PANEL};color:#c4d0dc;font-size:11px;letter-spacing:1px;cursor:pointer;transition:.2s}
      .selector-button.active {background:${CHAMPAGNE};border-color:${CHAMPAGNE};color:${NAVY};font-weight:800}
      .selector-button:disabled {opacity:.35;cursor:not-allowed}
      .selector-note {color:${MUTED};font-size:9px}
      .overview-grid {display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:22px 0 70px}
      .stat-card {padding:22px;background:${PANEL};border:1px solid rgba(210,180,140,.14)}
      .stat-card-top {display:flex;justify-content:space-between;align-items:center;color:${MUTED};font-size:10px;letter-spacing:1.5px}
      .stat-card-top svg {color:${CHAMPAGNE}}
      .stat-value {font-family:Georgia,serif;font-size:clamp(27px,3vw,38px);margin-top:20px;color:#f4eee4}
      .stat-note {margin-top:7px;color:${MUTED};font-size:10px}
      .section-heading,.quality-heading {display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:25px}
      .section-heading h2,.quality-heading h2 {font-family:Georgia,serif;font-size:clamp(28px,4vw,42px);font-weight:400;margin:8px 0 0}
      .section-index {color:${MUTED};font-size:9px;letter-spacing:1.7px}
      .tab-bar {display:flex;border-bottom:1px solid rgba(210,180,140,.22);gap:28px;overflow-x:auto}
      .tab-button {background:transparent;border:0;border-bottom:2px solid transparent;color:${MUTED};padding:15px 2px;font-size:12px;cursor:pointer;white-space:nowrap}
      .tab-button.selected {color:${CHAMPAGNE};border-bottom-color:${CHAMPAGNE}}
      .tab-content {padding-top:27px}
      .overview-detail-grid {display:grid;grid-template-columns:1fr 1fr;gap:16px}
      .detail-panel {background:${PANEL};border:1px solid rgba(210,180,140,.13);padding:25px}
      .panel-heading {display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:26px}
      .panel-heading h3,.table-intro h3 {font-family:Georgia,serif;font-size:25px;font-weight:400;margin:7px 0 0}
      .text-link {display:flex;align-items:center;gap:5px;color:${CHAMPAGNE};background:none;border:0;font-size:11px;cursor:pointer}
      .leader-list {display:flex;flex-direction:column;gap:18px}
      .leader-row {display:grid;grid-template-columns:25px minmax(0,1fr) auto;gap:12px;align-items:center}
      .leader-rank {color:${CHAMPAGNE};font-family:Georgia,serif;font-size:13px}
      .leader-name {color:#e6e9ed;font-size:12px;margin-bottom:8px}
      .leader-row strong {font-size:12px;color:${PALE}}
      .leader-track {height:3px;background:#263f59;overflow:hidden}
      .leader-fill {height:100%;background:${CHAMPAGNE}}
      .blue-fill {background:${BLUE}}
      .overview-bottom {display:grid;grid-template-columns:repeat(4,1fr);margin-top:16px;background:#0d2139;border:1px solid rgba(210,180,140,.12)}
      .mini-stat {padding:21px;border-right:1px solid rgba(210,180,140,.12)}
      .mini-stat:last-child {border-right:0}
      .mini-stat span,.season-summary span {display:block;color:${MUTED};font-size:9px;letter-spacing:1.4px}
      .mini-stat strong {display:block;font-family:Georgia,serif;font-size:27px;color:${PALE};margin:9px 0 5px}
      .mini-stat small {color:${MUTED};font-size:10px}
      .table-intro {display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:23px}
      .table-intro p {color:${MUTED};font-size:11px;margin:8px 0 0}
      .record-count {color:${CHAMPAGNE};font-size:11px;white-space:nowrap}
      .table-controls {display:flex;justify-content:space-between;margin-bottom:15px}
      .search-box {display:flex;align-items:center;gap:10px;width:min(100%,330px);padding:11px 13px;border:1px solid rgba(210,180,140,.2);background:${PANEL};color:${CHAMPAGNE}}
      .search-box input {min-width:0;width:100%;border:0;outline:0;background:transparent;color:#f4eee4;font-size:12px}
      .search-box input::placeholder {color:#8398ad}
      .table-scroll {overflow-x:auto;border:1px solid rgba(210,180,140,.16)}
      .table-scroll table {width:100%;min-width:760px;border-collapse:collapse;text-align:left}
      .table-scroll th {background:#173451;color:${CHAMPAGNE};font-size:9px;letter-spacing:1px;font-weight:600;white-space:nowrap}
      .table-scroll th,.table-scroll td {padding:15px 14px;border-bottom:1px solid rgba(210,180,140,.1)}
      .table-scroll th button {display:inline-flex;align-items:center;gap:5px;background:transparent;border:0;color:inherit;font:inherit;letter-spacing:inherit;cursor:pointer}
      .table-scroll td {color:#c3cfdb;font-size:11px;white-space:nowrap}
      .table-scroll tbody tr:hover {background:rgba(120,169,208,.07)}
      .table-scroll tbody tr:last-child td {border-bottom:0}
      .table-scroll td.player-cell {color:#f2eee7;font-weight:600}
      .table-scroll td.highlight-cell {color:${CHAMPAGNE};font-weight:700}
      .table-footnote {color:${MUTED};font-size:10px;line-height:1.8;margin-top:15px}
      .load-more {display:block;margin:20px auto 0;padding:11px 22px;border:1px solid rgba(210,180,140,.45);background:transparent;color:${CHAMPAGNE};font-size:11px;cursor:pointer}
      .load-more:hover {background:rgba(210,180,140,.1)}
      .empty-state {color:${MUTED};padding:24px;text-align:center;font-size:12px}
      .season-select {background:${PANEL};color:${PALE};border:1px solid rgba(210,180,140,.3);padding:11px 15px;font-size:11px;min-width:140px}
      .season-summary {display:grid;grid-template-columns:repeat(5,1fr);gap:1px;margin-bottom:22px;background:rgba(210,180,140,.15);border:1px solid rgba(210,180,140,.15)}
      .season-summary>div {background:${PANEL};padding:17px}
      .season-summary strong {display:block;font-family:Georgia,serif;color:${PALE};font-size:24px;margin-top:8px}
      .quality-section {margin-top:80px;padding:30px;background:#0d2139;border:1px solid rgba(210,180,140,.2)}
      .quality-heading {margin-bottom:28px}
      .verified-label {display:flex;align-items:center;gap:8px;color:#b9d7c3;font-size:9px;letter-spacing:1.2px}
      .quality-grid {display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
      .quality-item {padding:17px;background:${PANEL};border:1px solid rgba(210,180,140,.1);min-width:0}
      .quality-item span {display:block;color:${MUTED};font-size:10px;line-height:1.5}
      .quality-item strong {display:block;color:${PALE};font-family:Georgia,serif;font-size:24px;margin-top:9px;overflow-wrap:anywhere}
      .quality-note {display:flex;align-items:flex-start;gap:13px;padding-top:23px;margin-top:22px;border-top:1px solid rgba(210,180,140,.15);color:${CHAMPAGNE}}
      .quality-note svg {flex-shrink:0}
      .quality-note p {margin:0;color:#aebdca;font-size:11px;line-height:1.9}
      .statistics-footer {display:flex;justify-content:space-between;align-items:end;gap:20px;padding-top:30px;margin-top:38px;border-top:1px solid rgba(210,180,140,.18)}
      .statistics-footer strong,.statistics-footer span {display:block}
      .statistics-footer strong {color:${PALE};font-size:11px;letter-spacing:1.7px}
      .statistics-footer span {color:${MUTED};font-size:8px;letter-spacing:2px;margin-top:6px}
      .statistics-footer p {color:${MUTED};font-family:Georgia,serif;font-style:italic;font-size:13px}
      .loading-state,.error-state {min-height:65vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:${CHAMPAGNE};gap:12px;padding:24px}
      .loading-state h2,.error-state h2 {font-family:Georgia,serif;font-size:30px;font-weight:400;margin:10px 0 0}
      .loading-state p,.error-state p {color:${MUTED};font-size:12px;overflow-wrap:anywhere}
      .error-state button {margin-top:12px;padding:12px 22px;border:1px solid ${CHAMPAGNE};background:transparent;color:${CHAMPAGNE};cursor:pointer}
      @media(max-width:850px) {
        .overview-grid {grid-template-columns:repeat(2,1fr)}
        .hero-mark {width:175px;height:175px}
        .hero-mark-inner {width:145px;height:145px}
        .overview-bottom {grid-template-columns:repeat(2,1fr)}
        .mini-stat:nth-child(2) {border-right:0}
        .mini-stat:nth-child(-n+2) {border-bottom:1px solid rgba(210,180,140,.12)}
        .quality-grid {grid-template-columns:repeat(3,1fr)}
      }
      @media(max-width:600px) {
        .statistics-page {padding:25px 13px 45px}
        .statistics-hero {padding:25px 20px 20px}
        .hero-content {padding:42px 0 35px}
        .hero-content h1 {font-size:54px;letter-spacing:-2px}
        .hero-description {font-size:12px}
        .hero-mark {display:none}
        .hero-bottom {font-size:8px;gap:10px}
        .overview-grid {gap:9px;margin-bottom:50px}
        .stat-card {padding:16px}
        .stat-value {font-size:27px}
        .section-heading,.quality-heading {align-items:flex-start;flex-direction:column}
        .overview-detail-grid {grid-template-columns:1fr}
        .detail-panel {padding:18px}
        .overview-bottom {grid-template-columns:repeat(2,1fr)}
        .table-intro {align-items:flex-start;flex-direction:column}
        .season-summary {grid-template-columns:repeat(2,1fr)}
        .quality-section {padding:20px 15px;margin-top:55px}
        .quality-grid {grid-template-columns:repeat(2,1fr)}
        .statistics-footer {align-items:flex-start;flex-direction:column}
        .section-index {display:none}
        .selector-section {align-items:flex-start;flex-direction:column}
        .selector-button {padding:10px 14px}
      }
    `}</style>
  );
}
