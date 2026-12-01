const fs = require("fs");

for (const file of ["batting.csv", "bowling.csv"]) {
  const content = fs.readFileSync(
    `data/raw/processed/${file}`,
    "utf8"
  );

  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  const headers = lines[0].split(",");
  const column = file === "batting.csv" ? "average" : "average";
  const index = headers.indexOf(column);

  console.log(`\n--- ${file} ---`);

  if (index === -1) {
    console.log("Average column not found.");
    continue;
  }

  let invalidCount = 0;

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;

    const values = lines[i].split(",");
    const value = values[index]?.trim() ?? "";

    if (value !== "" && !Number.isFinite(Number(value))) {
      console.log(`Row ${i + 1}: average="${value}"`);
      invalidCount++;
    }
  }

  console.log(`Invalid average values: ${invalidCount}`);
}
