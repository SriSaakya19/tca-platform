import {
  getAllCricketStatistics,
  type FormatStatistics,
  type InternationalQuality,
} from "../lib/statistics";

async function main() {
  console.log("\n========================================");
  console.log(" TCA MULTI-FORMAT STATISTICS VALIDATION");
  console.log("========================================\n");

  const all = await getAllCricketStatistics();

  const datasets: FormatStatistics[] = [
    all.male.TEST,
    all.female.TEST,
    all.male.ODI,
    all.female.ODI,
    all.male.T20I,
    all.female.T20I,
    all.male.IPL,
  ];

  let failed = 0;

  for (const data of datasets) {
    const quality = data.quality as InternationalQuality;

    const expectedGender = data.format === "IPL"
      ? "male"
      : data.gender;

    const passed =
      data.batting.length === data.summary.battingPlayers &&
      data.bowling.length === data.summary.bowlingPlayers &&
      data.innings.length === data.summary.innings &&
      data.summary.matches > 0 &&
      data.batting.every((r) => r.player_id && r.player) &&
      data.bowling.every((r) => r.player_id && r.player);

    if (!passed) failed++;

    console.log(
      `${passed ? "PASS" : "FAIL"} | ${data.format.padEnd(4)} | ${expectedGender.padEnd(6)}`
    );

    console.log(`  Matches: ${data.summary.matches.toLocaleString()}`);
    console.log(`  Innings: ${data.summary.innings.toLocaleString()}`);
    console.log(`  Batting players: ${data.summary.battingPlayers.toLocaleString()}`);
    console.log(`  Bowling players: ${data.summary.bowlingPlayers.toLocaleString()}`);
    console.log(`  Total runs: ${data.summary.totalRuns.toLocaleString()}`);

    if (data.format !== "IPL") {
      console.log(`  Source files: ${quality.source_files.toLocaleString()}`);
      console.log(`  Invalid matches: ${quality.invalid_matches}`);
    }

    console.log("");
  }

  console.log("========================================");
  console.log(`DATASETS TESTED: ${datasets.length}`);
  console.log(`PASSED: ${datasets.length - failed}`);
  console.log(`FAILED: ${failed}`);
  console.log("========================================\n");

  if (failed > 0) {
    throw new Error("TCA multi-format validation failed.");
  }

  console.log("TCA MULTI-FORMAT ENGINE: SUCCESS");
}

main().catch((error) => {
  console.error("\nTCA MULTI-FORMAT ENGINE: FAILED");
  console.error(error);
  process.exitCode = 1;
});
