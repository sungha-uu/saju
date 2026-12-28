// 더 보는 주제의 점검: node scripts/check-topics.mjs
// 옛 책의 예와 맞는지, 한 답으로 몰리지 않는지 본다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { run, topicTools } from "../server/saju-engine.mjs";

const { readTopics, readPairTopics, readChildren, readWealth, readStars, readBody, readMeetingYears, readMonths, loadJieTerms, monthGanji, analyzeAt } = await topicTools();

// 『연해자평』: 갑자일 갑자시는 경금이 자에서 사(死). 『신봉통고』: 을일 신시는 경금이 건록(임관)이라 자식이 많다.
const chart = (stem, yinyang, element, hourStem, hourBranch, gender = "남성") => ({ dayMaster: { stem, yinyang, element }, pillars: { hour: { stem: hourStem, branch: hourBranch } }, input: { gender } });
assert.deepEqual([readChildren(chart("갑", "양", "목", "갑", "자"))].map(({ stage, count, order }) => [stage, count, order])[0], ["사", 0, "아들이 많음"]);
assert.equal(readChildren(chart("을", "음", "목", "갑", "신")).stage, "임관");
assert.equal(readChildren(chart("을", "음", "목", "갑", "신")).order, "먼저 딸, 나중 아들");
assert.equal(readChildren(chart("임", "양", "수", "임", "인", "여성")).stage, "임관");
assert.equal(readChildren({ ...chart("갑", "양", "목", "갑", "자"), pillars: { hour: null } }), null);

// 달의 기둥은 만세력으로 세운 월주와 같아야 한다. 15일은 언제나 그달의 절기 뒤다.
for (const year of [1984, 1999, 2010, 2026, 2027]) for (let month = 1; month <= 12; month += 1) {
  const { pillars } = await analyzeAt({ birthDate: `${year}-${String(month).padStart(2, "0")}-15`, birthTime: "12:00", gender: "남성" });
  const pillar = monthGanji(year, month);
  assert.equal(pillar.stem + pillar.branch, pillars.month.stem + pillars.month.branch, `${year}년 ${month}월`);
}

const terms = await loadJieTerms();
const tally = {};
const add = (name, key) => { tally[name] ??= {}; tally[name][key] = (tally[name][key] || 0) + 1; };
const charts = [];
for (let year = 1950; year <= 2005; year += 5) {
  const days = JSON.parse(readFileSync(new URL(`../data/calendar/${year}.json`, import.meta.url), "utf8"));
  for (let index = 0; index < days.length; index += 6) {
    const analysis = await analyzeAt({ birthDate: days[index].date, birthTime: `${String(((index / 6) * 5) % 24).padStart(2, "0")}:30`, gender: index % 4 < 2 ? "남성" : "여성" });
    charts.push(analysis);
    const topics = readTopics(analysis, terms);
    for (const { id, lead, lines } of topics) assert.ok(typeof lead === "string" && Array.isArray(lines) && (!lead || /[.]$/.test(lead)), id);
    assert.equal(topics.length, 12);
    assert.doesNotMatch(JSON.stringify(topics), /undefined|NaN|null|\[object/);
    const wealth = readWealth(analysis), children = readChildren(analysis), stars = readStars(analysis);
    add("돈의 모양", wealth.shape);
    add("재산", wealth.lean);
    add("자녀 노래", children.count);
    add("자녀 순서", children.order);
    add("조심할 곳", readBody(analysis).hazard || "없음");
    for (const [name, key] of [["역마", "horse"], ["도화", "flower"], ["화개", "canopy"], ["천을귀인", "noble"], ["문창", "literary"]]) add(name, stars[key].seats.length ? "있음" : "없음");
    add("인연의 신호가 둘 이상인 해", readMeetingYears(analysis).filter(({ signs }) => signs.length > 1).length);
  }
}
charts.forEach((mine, index) => {
  const theirs = charts[(index * 37 + 11) % charts.length];
  const topics = readPairTopics(mine, theirs, "연인");
  assert.doesNotMatch(JSON.stringify(topics), /undefined|NaN|null|\[object/);
  assert.equal(topics.some(({ id }) => id === "children"), mine.input.gender !== theirs.input.gender);
  add("둘 다 신호가 있는 해", topics[0].value.startsWith("두 사람 모두") ? "있음" : "없음");
  assert.deepEqual([...readPairTopics(mine, theirs, "친구")], []);
});
for (const [name, counts] of Object.entries(tally)) {
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, count]) => [key, (count / charts.length) * 100]);
  console.log(`${name}: ${rows.map(([key, rate]) => `${key} ${rate.toFixed(1)}%`).join(", ")}`);
  if (["재산", "자녀 노래", "자녀 순서"].includes(name)) assert.ok(rows[0][1] < 50, `${name}이 한쪽으로 몰립니다.`);
}

const months = readMonths(charts[0], terms);
const today = new Date();
assert.ok(new Date(`${months[0].from}T00:00:00+09:00`) <= today && today < new Date(`${months[1].from}T23:59:59+09:00`));
assert.ok(months.length >= 12 && months.filter(({ isNow }) => isNow).length === 1 && months.at(-1).month === 12);

// 아이에게는 재산, 인연, 자녀를 말하지 않는다.
const thisYear = new Date().getFullYear();
const child = await run({ service: "saju", input: { person: { name: "가나", birthDate: `${thisYear - 8}-05-15`, birthTime: "14:30", gender: "여성" } } });
assert.deepEqual(child.result.topics.map(({ id }) => id).filter((id) => ["wealth", "meeting", "children"].includes(id)), []);
console.log(`주제 점검 통과: 사주 ${charts.length}개`);
