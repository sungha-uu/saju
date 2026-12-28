// 하네스 점검: node scripts/check-sayings.mjs
// 1) 규칙마다 docs/sayings-harness.md에 항목이 있는지, 2) 여러 사주에서 판정이 어떻게 갈리는지 본다.
// 한 판정이 거의 모두에게(70% 초과) 또는 거의 아무에게도(1% 미만) 안 나오면 경고한다.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { rulesVersionProblems } from "../server/rules-version.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const source = ["reading-data.js", "reading-sayings.js", "reading.js", "classic.js", "app.js"].map(read).join("\n").replace(/\ninit\(\);\s*$/, "\n");
const app = vm.runInNewContext(`${source}\n({ readingSayings, analyzeSaju, applySolarTermPillars })`, { Intl, Date, console });

const { names, years } = JSON.parse(read("data/solar-terms.json"));
const terms = Object.entries(years).flatMap(([year, moments]) => moments.map((minutes, order) => ({ year: Number(year), order, name: names[order], minutes })));

const counts = Object.fromEntries(app.readingSayings.map(({ id }) => [id, { 남성: {}, 여성: {} }]));
const totals = { 남성: 0, 여성: 0 };
const problems = rulesVersionProblems();
for (let year = 1940; year <= 2015; year += 3) {
  const rows = JSON.parse(read(`data/calendar/${year}.json`)).filter((_, index) => index % 7 === 0);
  rows.forEach((row, index) => {
    const time = `${String((index * 5) % 24).padStart(2, "0")}:30`;
    const day = { date: row.date, solar_year: row.sy, lunar_year: row.ly, lunar_month: row.lm, lunar_day: row.ld, day_ganji: row.dg, is_leap_month: row.leap };
    for (const gender of ["남성", "여성"]) {
      for (const birthTime of [time, ""]) {
        const analysis = app.analyzeSaju({ calendarDay: app.applySolarTermPillars(day, birthTime, terms), birthDate: row.date, birthTime, gender });
        [analysis.reading.work, ...analysis.reading.family].forEach((item) => {
          if (/undefined|null|NaN/.test(item.text + item.note)) problems.push(`${item.id}: 깨진 문구 "${item.text}"`);
          if (birthTime) counts[item.id][gender][item.key] = (counts[item.id][gender][item.key] || 0) + 1;
        });
      }
      totals[gender] += 1;
    }
  });
}

const doc = read("docs/sayings-harness.md");
for (const { id, title } of app.readingSayings) {
  if (!doc.includes(`\`${id}\``)) problems.push(`${id}: docs/sayings-harness.md에 항목이 없습니다`);
  console.log(`\n${title} (${id})`);
  for (const gender of ["남성", "여성"]) {
    const rates = Object.entries(counts[id][gender]).sort((a, b) => b[1] - a[1]).map(([key, count]) => [key, (count / totals[gender]) * 100]);
    console.log(`  ${gender}: ${rates.map(([key, rate]) => `${key} ${rate.toFixed(1)}%`).join(", ")}`);
    rates.forEach(([key, rate]) => {
      if (rate > 70 || rate < 1) problems.push(`${id}: ${gender} "${key}" ${rate.toFixed(1)}%, 규칙이 너무 넓거나 좁습니다`);
    });
  }
}
console.log(`\n사주 ${totals.남성 + totals.여성}개 점검, 문제 ${problems.length}건`);
[...new Set(problems)].slice(0, 20).forEach((problem) => console.log(`- ${problem}`));
process.exitCode = problems.length ? 1 : 0;
