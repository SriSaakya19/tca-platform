
import { players } from "@/lib/players";
import { getIPLStatistics } from "@/lib/statistics";

export type CricketFormat =
  | "TEST"
  | "ODI"
  | "T20I"
  | "IPL"
  | "T20"
  | "FIRST_CLASS"
  | "LIST_A";

export type DataSource =
  | "Cricsheet"
  | "Official Scorecard"
  | "Verified Provider";

export type FormatBatting = {
  matches: number;
  innings: number;
  runs: number;
  ballsFaced: number | null;
  average: number | null;
  strikeRate: number | null;
  fours: number | null;
  sixes: number | null;
};

export type FormatBowling = {
  matches: number;
  innings: number;
  wickets: number;
  runsConceded: number;
  legalBalls: number;
  average: number | null;
  economy: number | null;
  strikeRate: number | null;
};

export type FormatRecord = {
  format: CricketFormat;
  source: DataSource;
  batting: FormatBatting | null;
  bowling: FormatBowling | null;
  verified: boolean;
};

export type PlayerIntelligence = {
  slug: string;
  name: string;
  role: string;
  category: string;
  formats: FormatRecord[];
};

export async function getPlayerIntelligence(
  slug: string
): Promise<PlayerIntelligence | null> {
  const player = players.find((item) => item.slug === slug);

  if (!player) return null;

  const stats = await getIPLStatistics();

  // IPL identity mappings will be added only after verification.
  const iplIds: Record<string, string> = {
    "shubman-gill": "b4b99816",
    "nitish-kumar-reddy": "aad0c365",
  };

  const playerId = iplIds[slug];

  const iplBatting = playerId
    ? stats.batting.find((item) => item.player_id === playerId)
    : null;

  const iplBowling = playerId
    ? stats.bowling.find((item) => item.player_id === playerId)
    : null;

  const formats: FormatRecord[] = [];

  if (iplBatting || iplBowling) {
    formats.push({
      format: "IPL",
      source: "Cricsheet",
      verified: true,

      batting: iplBatting
        ? {
            matches: iplBatting.matches,
            innings: iplBatting.innings,
            runs: iplBatting.runs,
            ballsFaced: iplBatting.balls_faced,
            average: iplBatting.average,
            strikeRate: iplBatting.strike_rate,
            fours: iplBatting.fours,
            sixes: iplBatting.sixes,
          }
        : null,

      bowling: iplBowling
        ? {
            matches: iplBowling.matches,
            innings: iplBowling.innings,
            wickets: iplBowling.wickets,
            runsConceded: iplBowling.runs_conceded,
            legalBalls: iplBowling.legal_balls,
            average: iplBowling.average,
            economy: iplBowling.economy,
            strikeRate: iplBowling.strike_rate,
          }
        : null,
    });
  }

  return {
    slug: player.slug,
    name: player.name,
    role: player.role,
    category: player.category,
    formats,
  };
}
