
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Crosshair,
  Lightbulb,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { players } from "@/lib/players";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type Format = "ipl" | "test" | "odi" | "t20i";
type Perspective = "fan" | "player" | "coach" | "analyst";

type PlayerOption = {
  number: number;
  name: string;
  slug: string;
  filename: string;
  role: string;
  roleGroup: string;
  category: string;
};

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
  source?: string;
  summary?: {
    matches?: number;
    deliveries?: number;
    battingPlayers?: number;
    bowlingPlayers?: number;
  };
  batting?: BattingRecord[];
  bowling?: BowlingRecord[];
};

type ApiResponse = {
  success: boolean;
  formats: Record<Format, FormatData>;
  error?: string;
};

type PlayerEvidence = {
  batting: BattingRecord | null;
  bowling: BowlingRecord | null;
  data: FormatData | null;
};

/* -------------------------------------------------------------------------- */
/* CONSTANTS                                                                  */
/* -------------------------------------------------------------------------- */

const FORMATS: { id: Format; label: string }[] = [
  { id: "ipl", label: "IPL" },
  { id: "test", label: "TEST" },
  { id: "odi", label: "ODI" },
  { id: "t20i", label: "T20I" },
];

const PERSPECTIVES: {
  id: Perspective;
  label: string;
  subtitle: string;
  description: string;
  icon: typeof Users;
}[] = [
  {
    id: "fan",
    label: "Fan",
    subtitle: "The story behind the numbers",
    description: "Understand the player's cricket journey through the available evidence.",
    icon: Users,
  },
  {
    id: "player",
    label: "Player",
    subtitle: "Your game, made clearer",
    description: "Simple, practical observations that help a player reflect on their game.",
    icon: UserRound,
  },
  {
    id: "coach",
    label: "Coach",
    subtitle: "A coaching perspective",
    description: "Evidence-led observations and questions for development conversations.",
    icon: ClipboardList,
  },
  {
    id: "analyst",
    label: "Analyst",
    subtitle: "Technical performance review",
    description: "A structured statistical view with transparent sample-size limitations.",
    icon: BarChart3,
  },
];

const aliases: Record<string, string[]> = {
  "Virat Kohli": ["V Kohli", "Virat Kohli"],
  "Rohit Sharma": ["RG Sharma", "Rohit Sharma"],
  "Shubman Gill": ["Shubman Gill", "S Gill"],
  "MS Dhoni": ["MS Dhoni", "M Dhoni"],
  "Yashasvi Jaiswal": ["YBK Jaiswal", "Yashasvi Jaiswal"],
  "Suryakumar Yadav": ["SA Yadav", "Suryakumar Yadav"],
  "Ravindra Jadeja": ["RA Jadeja", "Ravindra Jadeja"],
  "Jasprit Bumrah": ["JJ Bumrah", "Jasprit Bumrah"],
  "Hardik Pandya": ["HH Pandya", "Hardik Pandya"],
  "KL Rahul": ["KL Rahul"],
  "Rishabh Pant": ["RR Pant", "Rishabh Pant"],
  "Sanju Samson": ["SV Samson", "Sanju Samson"],
  "Ishan Kishan": ["Ishan Kishan", "I Kishan"],
  "Rinku Singh": ["Rinku Singh"],
  "Shreyas Iyer": ["SS Iyer", "Shreyas Iyer"],
  "Nitish Kumar Reddy": ["Nithish Kumar Reddy", "Nitish Kumar Reddy"],
  "Abhishek Sharma": ["Abhishek Sharma"],
  "Tilak Varma": ["Tilak Varma"],
  "Bhuvneshwar Kumar": ["B Kumar", "Bhuvneshwar Kumar"],
};

const preferredIds: Partial<Record<Format, Record<string, string>>> = {
  t20i: {
    "Rohit Sharma": "740742ef",
  },
};

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function safeNumber(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }

  return value;
}

function formatNumber(value: number | null | undefined, decimals = 0) {
  const number = safeNumber(value);

  if (number === null) return "—";

  return number.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function percentage(value: number | null, decimals = 1) {
  if (value === null) return "—";
  return `${formatNumber(value, decimals)}%`;
}

function getAliases(playerName: string) {
  return aliases[playerName] ?? [playerName];
}

function findRecord<T extends { player: string; player_id: string }>(
  records: T[] | undefined,
  playerName: string,
  format: Format,
): T | null {
  if (!records?.length) return null;

  const acceptedNames = getAliases(playerName).map(normalize);

  const matches = records.filter((record) =>
    acceptedNames.includes(normalize(record.player)),
  );

  if (matches.length === 0) return null;

  const preferredId = preferredIds[format]?.[playerName];

  if (preferredId) {
    const preferred = matches.find(
      (record) => record.player_id === preferredId,
    );

    if (preferred) return preferred;
  }

  const uniqueIds = [...new Set(matches.map((record) => record.player_id))];

  if (uniqueIds.length === 1) return matches[0];

  return null;
}

function getPlayerEvidence(
  api: ApiResponse | null,
  playerName: string,
  format: Format,
): PlayerEvidence {
  const data = api?.formats?.[format];

  if (!data) {
    return { batting: null, bowling: null, data: null };
  }

  return {
    batting: findRecord(data.batting, playerName, format),
    bowling: findRecord(data.bowling, playerName, format),
    data,
  };
}

function getBoundaryRuns(record: BattingRecord) {
  return record.fours * 4 + record.sixes * 6;
}

function getBoundaryPercentage(record: BattingRecord) {
  if (record.runs <= 0) return null;

  return (getBoundaryRuns(record) / record.runs) * 100;
}

function getBattingEvidence(record: BattingRecord) {
  const boundaryRuns = getBoundaryRuns(record);
  const boundaryShare = getBoundaryPercentage(record);
  const runsPerInnings =
    record.innings > 0 ? record.runs / record.innings : null;
  const ballsPerInnings =
    record.innings > 0 ? record.balls_faced / record.innings : null;

  return {
    boundaryRuns,
    boundaryShare,
    runsPerInnings,
    ballsPerInnings,
  };
}

function getBowlingSampleStatus(record: BowlingRecord) {
  if (record.legal_balls < 60) return "limited";
  if (record.legal_balls < 300) return "developing";
  return "established";
}

function getFormatName(format: Format) {
  return FORMATS.find((item) => item.id === format)?.label ?? format;
}

/* -------------------------------------------------------------------------- */
/* MAIN PAGE                                                                  */
/* -------------------------------------------------------------------------- */

export default function PlayerIntelligencePage() {
  const [api, setApi] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPlayer, setSelectedPlayer] = useState<PlayerOption | null>(
    (players as PlayerOption[]).find(
      (player) => player.name === "Nitish Kumar Reddy",
    ) ?? (players as PlayerOption[])[0] ?? null,
  );

  const [format, setFormat] = useState<Format>("ipl");
  const [perspective, setPerspective] = useState<Perspective>("fan");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/battle", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load verified cricket statistics.");
        }

        const result = (await response.json()) as ApiResponse;

        if (!result.success || !result.formats) {
          throw new Error(result.error || "The statistics source is unavailable.");
        }

        if (active) {
          setApi(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading intelligence.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const playerList = players as PlayerOption[];

  const filteredPlayers = useMemo(() => {
    const query = normalize(search.trim());

    if (!query) return playerList.slice(0, 12);

    return playerList
      .filter((player) => normalize(player.name).includes(query))
      .slice(0, 12);
  }, [playerList, search]);

  const evidence = useMemo(() => {
    if (!selectedPlayer) {
      return { batting: null, bowling: null, data: null };
    }

    return getPlayerEvidence(api, selectedPlayer.name, format);
  }, [api, selectedPlayer, format]);

  const batting = evidence.batting;
  const bowling = evidence.bowling;

  const battingInsights = useMemo(() => {
    if (!batting) return null;
    return getBattingEvidence(batting);
  }, [batting]);

  const activePerspective = PERSPECTIVES.find(
    (item) => item.id === perspective,
  )!;

  const hasAnyEvidence = Boolean(batting || bowling);

  const bowlingStatus = bowling
    ? getBowlingSampleStatus(bowling)
    : "unavailable";

  /* ------------------------------------------------------------------------ */
  /* EVIDENCE-LED INSIGHT GENERATION                                          */
  /* ------------------------------------------------------------------------ */

  const insights = useMemo(() => {
    const strengths: string[] = [];
    const opportunities: string[] = [];
    const observations: string[] = [];
    const questions: string[] = [];

    if (batting) {
      const details = getBattingEvidence(batting);

      observations.push(
        `The available ${format.toUpperCase()} record contains ${formatNumber(
          batting.runs,
        )} runs from ${formatNumber(batting.innings)} batting innings.`,
      );

      if (batting.average !== null) {
        observations.push(
          `The recorded batting average is ${formatNumber(
            batting.average,
            2,
          )}.`,
        );
      }

      if (batting.strike_rate !== null) {
        observations.push(
          `The recorded strike rate is ${formatNumber(
            batting.strike_rate,
            2,
          )}.`,
        );
      }

      if (batting.innings >= 10 && batting.runs > 0) {
        if (details.runsPerInnings !== null) {
          observations.push(
            `The player has scored an average of ${formatNumber(
              details.runsPerInnings,
              1,
            )} runs per recorded batting innings.`,
          );
        }

        if (
          batting.strike_rate !== null &&
          batting.strike_rate >= 140 &&
          format === "ipl"
        ) {
          strengths.push(
            "The recorded IPL strike rate indicates a high scoring rate across the available batting sample.",
          );
        } else if (
          batting.strike_rate !== null &&
          batting.strike_rate >= 100 &&
          format === "odi"
        ) {
          strengths.push(
            "The recorded ODI strike rate shows scoring at or above one run per ball in this sample.",
          );
        } else if (
          batting.strike_rate !== null &&
          batting.strike_rate >= 60 &&
          format === "test"
        ) {
          strengths.push(
            "The recorded Test strike rate shows a scoring rate above 60 runs per 100 balls in this sample.",
          );
        }

        if (details.boundaryShare !== null) {
          observations.push(
            `Boundaries account for ${formatNumber(
              details.boundaryShare,
              1,
            )}% of the recorded runs.`,
          );

          if (details.boundaryShare >= 50) {
            strengths.push(
              "A substantial share of the recorded runs has come through boundaries.",
            );
          }
        }

        if (batting.not_outs > 0) {
          observations.push(
            `The record includes ${formatNumber(
              batting.not_outs,
            )} not-out innings.`,
          );
        }

        if (
          batting.average !== null &&
          batting.average < 25 &&
          batting.dismissals >= 10
        ) {
          opportunities.push(
            "The recorded average is below 25 in this sample. Reviewing dismissal patterns and innings context would help explain the result.",
          );
        }

        if (
          batting.strike_rate !== null &&
          format === "ipl" &&
          batting.strike_rate < 110 &&
          batting.balls_faced >= 300
        ) {
          opportunities.push(
            "The recorded IPL scoring rate is below 110. Role, batting position and innings situations should be examined before drawing a performance conclusion.",
          );
        }

        if (
          batting.balls_faced > 0 &&
          batting.innings >= 10
        ) {
          questions.push(
            "How does scoring change across powerplay, middle overs and death overs?",
          );
        }

        questions.push(
          "How does the player perform against different bowling types and match situations?",
        );

        questions.push(
          "Are the scoring patterns consistent across batting positions?",
        );
      } else {
        opportunities.push(
          "The available batting sample is limited. More innings are needed before making a reliable assessment of consistency or development areas.",
        );
      }
    }

    if (bowling) {
      observations.push(
        `The available bowling record contains ${formatNumber(
          bowling.wickets,
        )} wickets from ${formatNumber(bowling.innings)} bowling innings.`,
      );

      observations.push(
        `The recorded bowling workload is ${formatNumber(
          bowling.legal_balls,
        )} legal deliveries.`,
      );

      if (bowling.economy !== null) {
        observations.push(
          `The recorded economy rate is ${formatNumber(
            bowling.economy,
            2,
          )} runs per over.`,
        );
      }

      if (bowling.legal_balls >= 60) {
        if (bowling.wickets > 0 && bowling.average !== null) {
          strengths.push(
            `The bowling record shows ${formatNumber(
              bowling.wickets,
            )} wickets, with a recorded bowling average of ${formatNumber(
              bowling.average,
              2,
            )}.`,
          );
        }

        if (bowling.economy !== null) {
          questions.push(
            "How does the economy rate change across different phases of an innings?",
          );
        }

        if (bowling.strike_rate !== null) {
          observations.push(
            `The recorded bowling strike rate is ${formatNumber(
              bowling.strike_rate,
              2,
            )} balls per wicket.`,
          );
        }

        questions.push(
          "Which bowling lengths, lines and variations are most effective?",
        );
      } else {
        opportunities.push(
          "The bowling sample is too small for a meaningful assessment. The available deliveries should not be used to label bowling as a strength or weakness.",
        );
      }
    }

    if (!batting && !bowling) {
      observations.push(
        "No matching player record was found in this format's available statistics.",
      );
    }

    if (strengths.length === 0 && hasAnyEvidence) {
      strengths.push(
        "The available record establishes a measurable performance baseline. More detailed match-level evidence is needed to identify specific strengths confidently.",
      );
    }

    if (opportunities.length === 0 && hasAnyEvidence) {
      opportunities.push(
        "The current aggregate dataset does not establish a specific weakness. Match-level context is needed before identifying a development priority.",
      );
    }

    return {
      strengths,
      opportunities,
      observations,
      questions,
    };
  }, [batting, bowling, format, hasAnyEvidence]);

  /* ------------------------------------------------------------------------ */
  /* PERSPECTIVE CONTENT                                                      */
  /* ------------------------------------------------------------------------ */

  function getPerspectiveContent() {
    if (!selectedPlayer) return null;

    const name = selectedPlayer.name;
    const formatName = getFormatName(format);

    if (!hasAnyEvidence) {
      return {
        eyebrow: "EVIDENCE NOT AVAILABLE",
        title: "The story needs a verified record.",
        intro:
          `We could not find a matching ${formatName} batting or bowling record for ${name}. TCA will not invent a performance story without evidence.`,
        highlights: [
          "Try another available format.",
          "The selected player may not have a record in this dataset.",
          "A missing record does not mean the player has never played the format.",
        ],
      };
    }

    if (perspective === "fan") {
      const story = batting
        ? `${name}'s ${formatName} record tells a story of ${formatNumber(
            batting.runs,
          )} runs across ${formatNumber(
            batting.matches,
          )} recorded matches. The batting numbers give us a starting point to understand the player's contribution.`
        : `${name} has a bowling record in the available ${formatName} dataset. The current evidence gives us a view of the bowling contribution, while the batting record is not available here.`;

      return {
        eyebrow: "THE FAN'S VIEW",
        title: "The story behind the scorecard.",
        intro: story,
        highlights: [
          batting
            ? `What stands out: ${formatNumber(
                batting.runs,
              )} recorded runs and ${formatNumber(
                batting.sixes,
              )} sixes in this dataset.`
            : "What stands out: a recorded bowling contribution is available.",
          batting && batting.strike_rate !== null
            ? `Scoring identity: a recorded strike rate of ${formatNumber(
                batting.strike_rate,
                2,
              )}.`
            : "The available data does not provide a batting strike rate.",
          batting && batting.average !== null
            ? `Consistency snapshot: a recorded average of ${formatNumber(
                batting.average,
                2,
              )}.`
            : "A batting average is not available in this record.",
          "What we still need: match situations, opposition quality and innings context to tell the complete story.",
        ],
      };
    }

    if (perspective === "player") {
      return {
        eyebrow: "THE PLAYER'S VIEW",
        title: "Understand what your numbers are saying.",
        intro:
          "Your statistics are a starting point, not a judgement. Use these observations to understand what is visible in the record and what deserves a closer look.",
        highlights: [
          batting
            ? `Your batting record includes ${formatNumber(
                batting.runs,
              )} runs from ${formatNumber(batting.innings)} innings.`
            : "No batting record is available in this format.",
          batting && batting.fours + batting.sixes > 0
            ? `You have recorded ${formatNumber(
                batting.fours,
              )} fours and ${formatNumber(batting.sixes)} sixes.`
            : "Boundary details are not available in this batting record.",
          bowling && bowling.legal_balls >= 60
            ? `Your bowling record includes ${formatNumber(
                bowling.wickets,
              )} wickets from ${formatNumber(bowling.legal_balls)} legal balls.`
            : "There is not enough bowling evidence here to assess your bowling performance.",
          "Reflection: which part of your game do you want to understand better through match footage and practice feedback?",
        ],
      };
    }

    if (perspective === "coach") {
      return {
        eyebrow: "THE COACH'S VIEW",
        title: "Observe. Understand. Develop.",
        intro:
          "A coach should use statistics to begin a conversation, not end one. These are evidence-led observations and coaching questions, not automatic instructions.",
        highlights: [
          batting
            ? `Batting baseline: ${formatNumber(
                batting.runs,
              )} runs across ${formatNumber(
                batting.innings,
              )} innings. Review innings-by-innings variation before assessing consistency.`
            : "Batting assessment requires a verified batting record.",
          batting
            ? "Review dismissal methods, scoring areas and performance by batting position using ball-by-ball or video evidence."
            : "Collect verified batting evidence before setting a batting development priority.",
          bowling && bowling.legal_balls >= 60
            ? `Bowling baseline: ${formatNumber(
                bowling.wickets,
              )} wickets from ${formatNumber(
                bowling.legal_balls,
              )} legal deliveries. Review phase-wise and role-specific performance.`
            : "Do not set a bowling development judgement from a very small sample.",
          "Coaching question: what does the video show that the aggregate statistics cannot explain?",
        ],
      };
    }

    return {
      eyebrow: "THE ANALYST'S VIEW",
      title: "Performance profile and evidence boundaries.",
      intro:
        "This view separates recorded outcomes from derived indicators and unresolved questions. Rates should be interpreted within format, role, batting position and sample size.",
      highlights: [
        batting
          ? `Batting volume: ${formatNumber(
              batting.runs,
            )} runs, ${formatNumber(
              batting.balls_faced,
            )} balls faced, ${formatNumber(
              batting.innings,
            )} innings and ${formatNumber(
              batting.dismissals,
            )} dismissals.`
          : "Batting record unavailable.",
        batting && battingInsights
          ? `Boundary contribution: ${formatNumber(
              battingInsights.boundaryRuns,
            )} boundary runs, representing ${percentage(
              battingInsights.boundaryShare,
            )} of total runs.`
          : "Boundary contribution cannot be calculated without batting data.",
        bowling
          ? `Bowling workload: ${formatNumber(
              bowling.legal_balls,
            )} legal balls, ${formatNumber(
              bowling.wickets,
            )} wickets and ${formatNumber(
              bowling.runs_conceded,
            )} runs conceded.`
          : "Bowling record unavailable.",
        "Limitations: this aggregate view does not establish phase-wise output, opposition-adjusted performance, pressure performance or shot-location patterns.",
      ],
    };
  }

  const perspectiveContent = getPerspectiveContent();

  /* ------------------------------------------------------------------------ */
  /* RENDER                                                                    */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="ti-page">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        .ti-page {
          min-height: 100vh;
          background: #08172b;
          color: #f4e7d6;
          font-family: inherit;
          padding: 34px 5vw 80px;
        }

        .ti-shell {
          width: 100%;
          max-width: 1320px;
          margin: 0 auto;
        }

        .ti-topline {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 38px;
        }

        .ti-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #d2b48c;
          font-size: 12px;
          letter-spacing: 2.5px;
          font-weight: 800;
        }

        .ti-brand-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(210, 180, 140, 0.5);
          border-radius: 12px;
        }

        .ti-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #a8c5d9;
          font-size: 11px;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }

        .ti-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #86c6a3;
          box-shadow: 0 0 12px rgba(134, 198, 163, 0.7);
        }

        .ti-hero {
          position: relative;
          overflow: hidden;
          padding: 54px 48px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          border-radius: 26px;
          background:
            radial-gradient(circle at 90% 15%, rgba(54, 105, 150, 0.28), transparent 35%),
            linear-gradient(135deg, #102b49 0%, #0b1d34 60%, #142b43 100%);
          margin-bottom: 28px;
        }

        .ti-hero::after {
          content: "";
          position: absolute;
          width: 300px;
          height: 300px;
          border: 1px solid rgba(210, 180, 140, 0.12);
          border-radius: 50%;
          right: -90px;
          bottom: -180px;
          box-shadow: 0 0 0 35px rgba(210, 180, 140, 0.025),
            0 0 0 70px rgba(210, 180, 140, 0.02);
          pointer-events: none;
        }

        .ti-eyebrow {
          color: #d2b48c;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 17px;
        }

        .ti-hero h1 {
          max-width: 760px;
          margin: 0;
          color: #f4e7d6;
          font-size: clamp(34px, 5vw, 62px);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -2px;
        }

        .ti-hero h1 span {
          color: #d2b48c;
        }

        .ti-hero p {
          max-width: 650px;
          margin: 22px 0 0;
          color: #b7c9d8;
          font-size: 15px;
          line-height: 1.9;
        }

        .ti-principles {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 28px;
        }

        .ti-principle {
          padding: 9px 13px;
          border: 1px solid rgba(210, 180, 140, 0.25);
          border-radius: 30px;
          color: #e4d4bd;
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .ti-panel {
          border: 1px solid rgba(179, 207, 229, 0.13);
          border-radius: 22px;
          background: #0d2038;
          padding: 26px;
          margin-bottom: 22px;
        }

        .ti-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .ti-section-heading h2 {
          margin: 0;
          color: #f4e7d6;
          font-size: 18px;
          font-weight: 750;
        }

        .ti-section-heading p {
          margin: 7px 0 0;
          color: #8faac0;
          font-size: 12px;
          line-height: 1.7;
        }

        .ti-label {
          display: block;
          color: #d2b48c;
          font-size: 10px;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          font-weight: 800;
          margin-bottom: 11px;
        }

        .ti-search-wrap {
          position: relative;
        }

        .ti-search {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 15px 17px;
          border: 1px solid rgba(179, 207, 229, 0.22);
          border-radius: 13px;
          background: #091a2e;
          color: #f4e7d6;
        }

        .ti-search input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f4e7d6;
          font: inherit;
          font-size: 14px;
        }

        .ti-search input::placeholder {
          color: #718da6;
        }

        .ti-search-results {
          position: absolute;
          z-index: 20;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          max-height: 320px;
          overflow-y: auto;
          padding: 7px;
          border: 1px solid rgba(210, 180, 140, 0.3);
          border-radius: 14px;
          background: #102640;
          box-shadow: 0 18px 45px rgba(0, 0, 0, 0.4);
        }

        .ti-player-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          padding: 12px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #e8dcc8;
          text-align: left;
          cursor: pointer;
        }

        .ti-player-option:hover {
          background: rgba(210, 180, 140, 0.12);
        }

        .ti-player-option small {
          color: #91abc1;
          font-size: 10px;
        }

        .ti-selected {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          margin-top: 19px;
          padding: 17px;
          border: 1px solid rgba(210, 180, 140, 0.18);
          border-radius: 13px;
          background: rgba(210, 180, 140, 0.045);
        }

        .ti-selected-name {
          color: #f4e7d6;
          font-size: 19px;
          font-weight: 800;
        }

        .ti-selected-meta {
          margin-top: 5px;
          color: #91abc1;
          font-size: 11px;
        }

        .ti-selected-status {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #a8c5d9;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .ti-format-list {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .ti-format-button {
          min-width: 75px;
          padding: 10px 15px;
          border: 1px solid rgba(179, 207, 229, 0.2);
          border-radius: 9px;
          background: #091a2e;
          color: #a9bfd1;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .ti-format-button:hover,
        .ti-format-button.active {
          border-color: #d2b48c;
          background: rgba(210, 180, 140, 0.12);
          color: #f4e7d6;
        }

        .ti-perspectives {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
        }

        .ti-perspective {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          min-height: 148px;
          padding: 19px;
          border: 1px solid rgba(179, 207, 229, 0.16);
          border-radius: 15px;
          background: #091a2e;
          color: #f4e7d6;
          text-align: left;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .ti-perspective:hover,
        .ti-perspective.active {
          border-color: rgba(210, 180, 140, 0.75);
          background: linear-gradient(145deg, #173653, #10243c);
          transform: translateY(-2px);
        }

        .ti-perspective-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: rgba(210, 180, 140, 0.12);
          color: #d2b48c;
        }

        .ti-perspective strong {
          font-size: 14px;
        }

        .ti-perspective small {
          color: #91abc1;
          font-size: 10px;
          line-height: 1.6;
        }

        .ti-story {
          position: relative;
          overflow: hidden;
          padding: 32px;
          border: 1px solid rgba(210, 180, 140, 0.24);
          border-radius: 22px;
          background:
            radial-gradient(circle at 100% 0%, rgba(67, 119, 159, 0.2), transparent 35%),
            linear-gradient(135deg, #122c48, #0d2038);
          margin-bottom: 22px;
        }

        .ti-story h2 {
          max-width: 850px;
          margin: 0 0 14px;
          color: #f4e7d6;
          font-size: clamp(24px, 3vw, 35px);
          line-height: 1.2;
          letter-spacing: -0.7px;
        }

        .ti-story-intro {
          max-width: 900px;
          margin: 0;
          color: #b8cbd9;
          font-size: 14px;
          line-height: 1.9;
        }

        .ti-highlight-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-top: 25px;
        }

        .ti-highlight {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 15px;
          border: 1px solid rgba(179, 207, 229, 0.12);
          border-radius: 12px;
          background: rgba(5, 18, 33, 0.35);
          color: #d7e1e9;
          font-size: 12px;
          line-height: 1.8;
        }

        .ti-highlight svg {
          flex-shrink: 0;
          margin-top: 3px;
          color: #d2b48c;
        }

        .ti-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 22px;
        }

        .ti-metric {
          padding: 19px;
          border: 1px solid rgba(179, 207, 229, 0.13);
          border-radius: 15px;
          background: #0d2038;
          min-width: 0;
        }

        .ti-metric-label {
          color: #91abc1;
          font-size: 10px;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }

        .ti-metric-value {
          margin-top: 12px;
          color: #f4e7d6;
          font-size: clamp(23px, 3vw, 32px);
          font-weight: 800;
          letter-spacing: -1px;
          overflow-wrap: anywhere;
        }

        .ti-metric-note {
          margin-top: 6px;
          color: #718da6;
          font-size: 10px;
          line-height: 1.5;
        }

        .ti-two-column {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 22px;
        }

        .ti-insight-card {
          padding: 24px;
          border: 1px solid rgba(179, 207, 229, 0.14);
          border-radius: 17px;
          background: #0d2038;
        }

        .ti-insight-card h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 18px;
          color: #f4e7d6;
          font-size: 15px;
        }

        .ti-insight-card h3 svg {
          color: #d2b48c;
        }

        .ti-insight-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 0;
          border-top: 1px solid rgba(179, 207, 229, 0.1);
          color: #b7c9d8;
          font-size: 12px;
          line-height: 1.8;
        }

        .ti-insight-item svg {
          flex-shrink: 0;
          margin-top: 3px;
          color: #d2b48c;
        }

        .ti-evidence-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .ti-evidence-item {
          padding: 16px;
          border: 1px solid rgba(179, 207, 229, 0.12);
          border-radius: 12px;
          background: #091a2e;
          color: #b7c9d8;
          font-size: 12px;
          line-height: 1.8;
        }

        .ti-evidence-item strong {
          display: block;
          margin-bottom: 6px;
          color: #d2b48c;
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .ti-note {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 17px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          border-radius: 13px;
          background: rgba(210, 180, 140, 0.055);
          color: #a9bfd1;
          font-size: 11px;
          line-height: 1.8;
          margin-top: 18px;
        }

        .ti-note svg {
          flex-shrink: 0;
          color: #d2b48c;
          margin-top: 2px;
        }

        .ti-error,
        .ti-empty {
          padding: 30px;
          border: 1px solid rgba(210, 180, 140, 0.2);
          border-radius: 16px;
          background: #0d2038;
          color: #c6d5e1;
          text-align: center;
        }

        .ti-error button {
          margin-top: 15px;
          padding: 10px 18px;
          border: 1px solid #d2b48c;
          border-radius: 8px;
          background: transparent;
          color: #f4e7d6;
          cursor: pointer;
        }

        .ti-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 45px;
          color: #b7c9d8;
          font-size: 13px;
        }

        .ti-loading svg {
          color: #d2b48c;
          animation: ti-spin 1s linear infinite;
        }

        @keyframes ti-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .ti-footer {
          padding: 28px 5px 0;
          border-top: 1px solid rgba(179, 207, 229, 0.12);
          color: #718da6;
          font-size: 10px;
          line-height: 1.9;
          letter-spacing: 0.4px;
        }

        .ti-footer strong {
          color: #d2b48c;
          letter-spacing: 1.5px;
        }

        @media (max-width: 900px) {
          .ti-perspectives {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .ti-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .ti-page {
            padding: 20px 15px 55px;
          }

          .ti-hero {
            padding: 35px 23px;
          }

          .ti-panel {
            padding: 19px;
          }

          .ti-story {
            padding: 24px 19px;
          }

          .ti-two-column,
          .ti-highlight-list,
          .ti-evidence-grid {
            grid-template-columns: 1fr;
          }

          .ti-perspectives {
            gap: 9px;
          }

          .ti-perspective {
            min-height: 132px;
            padding: 14px;
          }

          .ti-selected {
            align-items: flex-start;
          }
        }

        @media (max-width: 390px) {
          .ti-perspectives {
            grid-template-columns: 1fr;
          }

          .ti-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>

      <div className="ti-shell">
        {/* HEADER */}

        <header className="ti-topline">
          <div className="ti-brand">
            <span className="ti-brand-icon">
              <BrainCircuit size={21} />
            </span>
            <span>THE CRICKET ALCHEMIST</span>
          </div>

          <div className="ti-status">
            <span className="ti-status-dot" />
            EVIDENCE-LED INTELLIGENCE
          </div>
        </header>

        {/* HERO */}

        <section className="ti-hero">
          <div className="ti-eyebrow">TCA · PLAYER INTELLIGENCE</div>

          <h1>
            Beyond the numbers.
            <br />
            <span>Into the game.</span>
          </h1>

          <p>
            Every player has a story. Every performance has a pattern.
            TCA transforms available verified cricket statistics into
            meaningful observations for fans, players, coaches and analysts.
          </p>

          <div className="ti-principles">
            <span className="ti-principle">Evidence First</span>
            <span className="ti-principle">Context Matters</span>
            <span className="ti-principle">Growth Over Labels</span>
          </div>
        </section>

        {/* PLAYER SELECTOR */}

        <section className="ti-panel">
          <div className="ti-section-heading">
            <div>
              <h2>Choose a player</h2>
              <p>
                Explore the available intelligence for a player in your
                selected format.
              </p>
            </div>
            <Target size={23} color="#d2b48c" />
          </div>

          <label className="ti-label">SEARCH PLAYER DIRECTORY</label>

          <div className="ti-search-wrap">
            <div className="ti-search">
              <Search size={19} color="#d2b48c" />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false);

                  if (event.key === "Enter" && filteredPlayers.length > 0) {
                    setSelectedPlayer(filteredPlayers[0]);
                    setSearch("");
                    setSearchOpen(false);
                  }
                }}
                placeholder="Search a cricketer..."
                aria-label="Search player"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  style={{
                    border: 0,
                    background: "transparent",
                    color: "#91abc1",
                    cursor: "pointer",
                  }}
                >
                  <X size={17} />
                </button>
              )}
            </div>

            {searchOpen && (
              <div className="ti-search-results">
                {filteredPlayers.length > 0 ? (
                  filteredPlayers.map((player) => (
                    <button
                      type="button"
                      className="ti-player-option"
                      key={player.slug}
                      onClick={() => {
                        setSelectedPlayer(player);
                        setSearch("");
                        setSearchOpen(false);
                      }}
                    >
                      <span>{player.name}</span>
                      <small>{player.role}</small>
                    </button>
                  ))
                ) : (
                  <div className="ti-player-option">
                    No matching player found.
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedPlayer && (
            <div className="ti-selected">
              <div>
                <div className="ti-label">CURRENTLY EXPLORING</div>
                <div className="ti-selected-name">
                  {selectedPlayer.name}
                </div>
                <div className="ti-selected-meta">
                  {selectedPlayer.role} · {selectedPlayer.category}
                </div>
              </div>

              <div className="ti-selected-status">
                <ShieldCheck size={16} />
                PLAYER SELECTED
              </div>
            </div>
          )}
        </section>

        {/* FORMAT SELECTOR */}

        <section className="ti-panel">
          <div className="ti-section-heading">
            <div>
              <h2>Select the format</h2>
              <p>Each format is assessed using its own available record.</p>
            </div>
            <Activity size={22} color="#d2b48c" />
          </div>

          <div className="ti-format-list">
            {FORMATS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`ti-format-button ${
                  format === item.id ? "active" : ""
                }`}
                onClick={() => setFormat(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* PERSPECTIVES */}

        <section className="ti-panel">
          <div className="ti-section-heading">
            <div>
              <h2>Choose your perspective</h2>
              <p>
                One verified evidence base. Four different ways to understand
                the game.
              </p>
            </div>
            <Sparkles size={22} color="#d2b48c" />
          </div>

          <div className="ti-perspectives">
            {PERSPECTIVES.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.id}
                  className={`ti-perspective ${
                    perspective === item.id ? "active" : ""
                  }`}
                  onClick={() => setPerspective(item.id)}
                >
                  <span className="ti-perspective-icon">
                    <Icon size={19} />
                  </span>

                  <strong>{item.label}</strong>
                  <small>{item.subtitle}</small>
                </button>
              );
            })}
          </div>

          <div className="ti-note">
            <Lightbulb size={17} />
            <span>{activePerspective.description}</span>
          </div>
        </section>

        {/* LOADING / ERROR */}

        {loading && (
          <div className="ti-loading">
            <LoaderCircle size={22} />
            Preparing verified player intelligence...
          </div>
        )}

        {!loading && error && (
          <div className="ti-error">
            <CircleHelp
              size={30}
              color="#d2b48c"
              style={{ margin: "0 auto 12px" }}
            />
            <h3>Intelligence could not be loaded</h3>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {/* INTELLIGENCE CONTENT */}

        {!loading && !error && selectedPlayer && (
          <>
            {/* STORY / PERSPECTIVE */}

            <section className="ti-story">
              <div className="ti-eyebrow">
                {perspectiveContent?.eyebrow}
              </div>

              <h2>{perspectiveContent?.title}</h2>

              <p className="ti-story-intro">
                {perspectiveContent?.intro}
              </p>

              <div className="ti-highlight-list">
                {perspectiveContent?.highlights.map((item, index) => (
                  <div className="ti-highlight" key={index}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* PERFORMANCE SNAPSHOT */}

            <section>
              <div className="ti-section-heading">
                <div>
                  <div className="ti-eyebrow">PERFORMANCE SNAPSHOT</div>
                  <h2>
                    {selectedPlayer.name} · {getFormatName(format)}
                  </h2>
                  <p>
                    Recorded career statistics in the available dataset.
                  </p>
                </div>
                <TrendingUp size={23} color="#d2b48c" />
              </div>

              <div className="ti-metrics">
                <div className="ti-metric">
                  <div className="ti-metric-label">Runs</div>
                  <div className="ti-metric-value">
                    {formatNumber(batting?.runs)}
                  </div>
                  <div className="ti-metric-note">
                    {formatNumber(batting?.innings)} batting innings
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Batting average</div>
                  <div className="ti-metric-value">
                    {formatNumber(batting?.average, 2)}
                  </div>
                  <div className="ti-metric-note">
                    {formatNumber(batting?.dismissals)} dismissals
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Strike rate</div>
                  <div className="ti-metric-value">
                    {formatNumber(batting?.strike_rate, 2)}
                  </div>
                  <div className="ti-metric-note">
                    Runs per 100 balls
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Matches</div>
                  <div className="ti-metric-value">
                    {formatNumber(
                      Math.max(
                        batting?.matches ?? 0,
                        bowling?.matches ?? 0,
                      ),
                    )}
                  </div>
                  <div className="ti-metric-note">
                    Recorded matches
                  </div>
                </div>
              </div>

              <div className="ti-metrics">
                <div className="ti-metric">
                  <div className="ti-metric-label">Wickets</div>
                  <div className="ti-metric-value">
                    {formatNumber(bowling?.wickets)}
                  </div>
                  <div className="ti-metric-note">
                    Recorded wickets
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Economy</div>
                  <div className="ti-metric-value">
                    {formatNumber(bowling?.economy, 2)}
                  </div>
                  <div className="ti-metric-note">
                    Runs conceded per over
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Bowling average</div>
                  <div className="ti-metric-value">
                    {formatNumber(bowling?.average, 2)}
                  </div>
                  <div className="ti-metric-note">
                    Runs conceded per wicket
                  </div>
                </div>

                <div className="ti-metric">
                  <div className="ti-metric-label">Overs</div>
                  <div className="ti-metric-value">
                    {formatNumber(bowling?.overs, 1)}
                  </div>
                  <div className="ti-metric-note">
                    Recorded bowling workload
                  </div>
                </div>
              </div>
            </section>

            {/* DERIVED BATTING DETAILS */}

            {batting && battingInsights && (
              <section className="ti-panel">
                <div className="ti-section-heading">
                  <div>
                    <div className="ti-eyebrow">BATTING PROFILE</div>
                    <h2>How the runs are built</h2>
                    <p>
                      Derived indicators calculated from the available
                      batting record.
                    </p>
                  </div>
                  <Crosshair size={23} color="#d2b48c" />
                </div>

                <div className="ti-evidence-grid">
                  <div className="ti-evidence-item">
                    <strong>Boundary runs</strong>
                    {formatNumber(battingInsights.boundaryRuns)}
                    <br />
                    Runs scored through fours and sixes.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Boundary share</strong>
                    {percentage(battingInsights.boundaryShare)}
                    <br />
                    Share of recorded runs coming from boundaries.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Fours</strong>
                    {formatNumber(batting.fours)}
                    <br />
                    Recorded four-run boundaries.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Sixes</strong>
                    {formatNumber(batting.sixes)}
                    <br />
                    Recorded six-run boundaries.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Runs per innings</strong>
                    {formatNumber(battingInsights.runsPerInnings, 2)}
                    <br />
                    Total runs divided by recorded batting innings.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Balls per innings</strong>
                    {formatNumber(battingInsights.ballsPerInnings, 2)}
                    <br />
                    Balls faced divided by recorded batting innings.
                  </div>
                </div>
              </section>
            )}

            {/* BOWLING SAMPLE */}

            {bowling && (
              <section className="ti-panel">
                <div className="ti-section-heading">
                  <div>
                    <div className="ti-eyebrow">BOWLING PROFILE</div>
                    <h2>Workload and evidence coverage</h2>
                    <p>
                      Bowling figures should be interpreted alongside the
                      number of deliveries and opportunities.
                    </p>
                  </div>
                  <Trophy size={23} color="#d2b48c" />
                </div>

                <div className="ti-evidence-grid">
                  <div className="ti-evidence-item">
                    <strong>Legal deliveries</strong>
                    {formatNumber(bowling.legal_balls)}
                    <br />
                    Recorded legal balls bowled.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Runs conceded</strong>
                    {formatNumber(bowling.runs_conceded)}
                    <br />
                    Recorded runs conceded.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Bowling strike rate</strong>
                    {formatNumber(bowling.strike_rate, 2)}
                    <br />
                    Balls per wicket.
                  </div>

                  <div className="ti-evidence-item">
                    <strong>Sample coverage</strong>
                    {bowlingStatus === "limited"
                      ? "Limited sample"
                      : bowlingStatus === "developing"
                        ? "Developing sample"
                        : "Larger sample"}
                    <br />
                    Based on recorded legal deliveries, not player quality.
                  </div>
                </div>

                {bowlingStatus === "limited" && (
                  <div className="ti-note">
                    <CircleHelp size={17} />
                    <span>
                      Fewer than 60 legal deliveries are available in this
                      record. TCA will not make a strong bowling assessment
                      from this limited sample.
                    </span>
                  </div>
                )}
              </section>
            )}

            {/* STRENGTHS AND OPPORTUNITIES */}

            <section className="ti-two-column">
              <div className="ti-insight-card">
                <h3>
                  <ArrowUpRight size={19} />
                  What stands out
                </h3>

                {insights.strengths.map((item, index) => (
                  <div className="ti-insight-item" key={index}>
                    <CheckCircle2 size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="ti-insight-card">
                <h3>
                  <ArrowDownRight size={19} />
                  What needs a closer look
                </h3>

                {insights.opportunities.map((item, index) => (
                  <div className="ti-insight-item" key={index}>
                    <CircleHelp size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* MATCH PATTERNS / QUESTIONS */}

            <section className="ti-panel">
              <div className="ti-section-heading">
                <div>
                  <div className="ti-eyebrow">THE NEXT LAYER</div>
                  <h2>Questions worth investigating</h2>
                  <p>
                    These are not claims about the player. They are the next
                    questions that deeper match-level data can answer.
                  </p>
                </div>
                <Lightbulb size={23} color="#d2b48c" />
              </div>

              <div className="ti-evidence-grid">
                {insights.questions.map((item, index) => (
                  <div className="ti-evidence-item" key={index}>
                    <strong>Research question {index + 1}</strong>
                    {item}
                  </div>
                ))}
              </div>
            </section>

            {/* OBSERVATIONS */}

            <section className="ti-panel">
              <div className="ti-section-heading">
                <div>
                  <div className="ti-eyebrow">EVIDENCE REGISTER</div>
                  <h2>What the data actually shows</h2>
                  <p>
                    Recorded facts and observations from the selected
                    format's available aggregate dataset.
                  </p>
                </div>
                <BarChart3 size={23} color="#d2b48c" />
              </div>

              {insights.observations.map((item, index) => (
                <div className="ti-insight-item" key={index}>
                  <CheckCircle2 size={16} />
                  <span>{item}</span>
                </div>
              ))}

              <div className="ti-note">
                <ShieldCheck size={17} />
                <span>
                  <strong>Evidence boundary:</strong> Aggregate statistics
                  alone cannot establish shot selection, dismissal patterns,
                  performance under pressure, phase-wise scoring, opposition
                  quality, technical weaknesses or training needs. Those
                  require detailed ball-by-ball, match-context, video or
                  player-provided evidence.
                </span>
              </div>
            </section>
          </>
        )}

        {/* FOOTER */}

        <footer className="ti-footer">
          <strong>THE CRICKET ALCHEMIST</strong>
          <br />
          CRICKET, UNDERSTOOD.
          <br />
          <br />
          Intelligence built on available verified evidence. Statistics
          describe recorded performance; context explains the game.
          <br />
          TCA · Evidence First · Context Matters · Growth Over Labels
        </footer>
      </div>
    </main>
  );
}
