import { getIPLStatistics } from "./lib/statistics";

async function main() {
  try {
    const data = await getIPLStatistics();

    console.log("TCA STATISTICS ENGINE: SUCCESS");
    console.log("Format:", data.format);
    console.log("Batting records:", data.batting.length);
    console.log("Bowling records:", data.bowling.length);
    console.log("Innings records:", data.innings.length);
    console.log("Summary:", data.summary);
  } catch (error) {
    console.error("TCA STATISTICS ENGINE: FAILED");
    console.error(error);
  }
}

main();
