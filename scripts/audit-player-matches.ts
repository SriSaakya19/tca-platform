          /* ==========================================================
   TCA PLAYER MATCH AUDIT
   Run from the project root:

     npx tsx scripts/audit-player-matches.ts

   Prints how each of the 60 players resolves and writes
   player-match-report.csv. For players that are ambiguous or
   not found, it lists candidate IDs so YOU can verify them and
   add them to VERIFIED_PLAYER_IDS in lib/statistics.ts.
   It changes no data.
========================================================== */

import { writeFileSync } from "node:fs";
import { players } from "../lib/players";
import {
  VERIFIED_PLAYER_IDS,
  collectNameRecords,
  getAllCricketStatistics,
  getPlayerCareerStatisticsByName,
  normalizePlayerName,
  resolvePlayerByName,
  type CricketFormat,
} from "../lib/statistics";

const FORMATS: CricketFormat[] = ["TEST", "ODI", "T20I", "IPL"];

function csv(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

async function main() {
  const allData = await getAllCricketStatistics();
  const records = collectNameRecords(allData, "male");

  const rows: (string | number)[][] = [
    ["#", "player", "slug", "status", "method", "player_id", "names_in_data", ...FORMATS],
  ];

  const needsReview: string[] = [];

  for (const player of players) {
    const career = await getPlayerCareerStatisticsByName(
      player.name,
      "male",
      { slug: player.slug }
    );

    if (career) {
      const coverage = FORMATS.map((format) => {
        const item = career.formats[format];
        return `${item.batting ? "B" : "-"}${item.bowling ? "W" : "-"}`;
      });

      rows.push([
        player.number, player.name, player.slug, "MATCHED",
        career.identity.method, career.identity.playerId,
        career.identity.sourceNames.join(" | "), ...coverage,
      ]);
      continue;
    }

    const result = resolvePlayerByName(player.name, records);

    if (result.status === "ambiguous") {
      rows.push([player.number, player.name, player.slug, "AMBIGUOUS", result.method, "", "", "", "", "", ""]);
      needsReview.push(
        `\n[${player.number}] ${player.name}  (${player.slug}) AMBIGUOUS via ${result.method}\n` +
        result.candidates.map((c) => `    ${c.player_id}  ${c.player}`).join("\n")
      );
    } else {
      const surname = normalizePlayerName(player.name.split(" ").slice(-1)[0]);
      const seen = new Set<string>();
      const lookalikes = records
        .filter((r) => normalizePlayerName(r.player).includes(surname))
        .filter((r) => {
          const key = `${r.player_id}|${r.player}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .slice(0, 12);

      rows.push([player.number, player.name, player.slug, "NOT FOUND", "", "", "", "", "", "", ""]);
      needsReview.push(
        `\n[${player.number}] ${player.name}  (${player.slug}) NOT FOUND` +
        (lookalikes.length
          ? "\n  surname look-alikes:\n" + lookalikes.map((c) => `    ${c.player_id}  ${c.player}`).join("\n")
          : "\n  no surname look-alikes in the downloaded data")
      );
    }
  }

  writeFileSync("player-match-report.csv", rows.map((r) => r.map(csv).join(",")).join("\n"), "utf-8");

  const matched = rows.slice(1).filter((r) => r[3] === "MATCHED").length;
  console.log(`\nMATCHED ${matched} / ${players.length}`);
  console.table(rows.slice(1).map((r) => ({ "#": r[0], player: r[1], status: r[3], method: r[4], id: r[5], names: r[6], TEST: r[7], ODI: r[8], T20I: r[9], IPL: r[10] })));

  if (needsReview.length) {
    console.log("\n===== NEEDS HUMAN REVIEW =====" + needsReview.join("\n"));
  }
  console.log(`\nVerified IDs in use: ${Object.keys(VERIFIED_PLAYER_IDS).length}`);
  console.log("Report saved: player-match-report.csv");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});