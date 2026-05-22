import fs from "node:fs";

const [inputPath, outputPath = "public/data/sessions.json"] = process.argv.slice(2);

if (!inputPath) {
  console.error("Usage: node scripts/normalize-csv.mjs sessions.csv [public/data/sessions.json]");
  process.exit(1);
}

const csv = fs.readFileSync(inputPath, "utf8");
const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
const headers = parseCsvLine(headerLine);

const sessions = lines
  .filter(Boolean)
  .map((line, index) => {
    const cells = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, i) => [header, cells[i] || ""]));
    return {
      id: row.id || slugify(`${row.date}-${row.startTime}-${row.title}-${index}`),
      date: row.date,
      startTime: row.startTime,
      endTime: row.endTime,
      title: row.title,
      type: row.type || "Session",
      track: row.track || "TBA",
      room: row.room || "TBA",
      chairs: row.chairs || "TBA",
      speakers: row.speakers || "TBA",
      abstract: row.abstract || "",
      sourceUrl: row.sourceUrl || "https://www.aib.world/events/2026-annual-meeting/program/schedule-of-sessions/"
    };
  });

fs.writeFileSync(outputPath, `${JSON.stringify(sessions, null, 2)}\n`);
console.log(`Wrote ${sessions.length} sessions to ${outputPath}`);

function parseCsvLine(line) {
  const cells = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];
    if (char === "\"" && quoted && next === "\"") {
      value += "\"";
      i += 1;
    } else if (char === "\"") {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(value);
      value = "";
    } else {
      value += char;
    }
  }

  cells.push(value);
  return cells.map((cell) => cell.trim());
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
