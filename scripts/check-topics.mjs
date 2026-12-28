// 더 보는 주제의 점검: node scripts/check-topics.mjs
// 옛 책의 예와 맞는지, 한 답으로 몰리지 않는지 본다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readPattern } from "../naming/birth-score.js";
import { run, topicTools } from "../server/saju-engine.mjs";

const { readTopics, readPairTopics, readChildren, readWealth, readStars, readKin, readTemper, readVessel, readBond, readSharedLuck, readBody, judgeElement, readMeetingYears, readSamjae, readGrip, readKitchen, readGifts, readOuting, readHobby, readYearMarks, readMonths, loadJieTerms, monthGanji, analyzeAt, getTenGod, stemInfo, branchInfo } = await topicTools();
const patternTools = { getTenGod, stemInfo, branchInfo };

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

// 펼친 글은 첫 문장에 없는 것만 말한다. 줄마다 첫 문장에 없는 낱말이나 새 해가 있어야 하고, 해만 다르고 말이 같은 줄이 둘이면 안 된다.
const particles = /(입니다|합니다|습니다|에서는|에는|에게|은|는|이|가|을|를|에|의|도|와|과|로)?[.,:]*$/;
const wordsOf = (line) => line.split(/[\s,·]+/).map((word) => word.replace(particles, "")).filter((word) => word.length > 1);
function assertAddsNew({ id, title, lead, lines }) {
  const said = `${title} ${lead}`;
  for (const line of lines) assert.ok(wordsOf(line).filter((word) => !said.includes(word)).length >= 1 || (line.match(/\d{4}년/g) ?? []).some((year) => !said.includes(year)), `${id}: 첫 문장과 같은 말 "${line}"`);
  const shapes = [...lines].map((line) => line.replace(/\d{4}년[\s,]*/g, ""));
  assert.equal(new Set(shapes).size, shapes.length, `${id}: 해만 다르고 같은 줄 ${lines.join(" / ")}`);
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
    for (const { id, lead, lines, method } of topics) assert.ok(["전통", "우리 방식", "민속"].includes(method) && !/우리 방식/.test(lead + lines.join()) && typeof lead === "string" && Array.isArray(lines) && (!lead || /[.]$/.test(lead)), id);
    const grip = readGrip(analysis), gifts = readGifts(analysis), hobby = readHobby(analysis);
    assert.ok(hobby.elements.length >= 1);
    assert.equal(hobby.names.length, hobby.elements.length ** 2);
    // 행운의 색과 숫자는 부담스러운 오행에서 고르지 않는다.
    const token = topics.find(({ id }) => id === "token");
    assert.deepEqual([...token.value.matchAll(/([목화토금수])\(/g)].map(([, element]) => element), [...hobby.elements]);
    // 화면의 글에는 풀어 주지 않은 용어를 쓰지 않는다.
    for (const { id, lead, lines } of topics) assert.doesNotMatch([lead, ...lines].join(" "), /비겁|식상|재성|관성|인성|정재|편재|천간|지지|일간|용신|재다신약|이 사람에게는|대운/, id);
    topics.forEach(assertAddsNew);
    const { hazards } = readBody(analysis);
    for (const { element, count } of analysis.classic.elements) assert.equal(hazards.some((item) => item.element === element), count >= 2 && judgeElement(analysis.classic.gods, element).verdict === "부담");
    const temper = readTemper(analysis);
    assert.equal(topics.length, 15 + [temper.many.length || temper.none.length || temper.isChief, grip, grip, readKitchen(analysis), gifts.seat || gifts.hands].filter(Boolean).length);
    assert.equal(topics.some(({ id }) => id === "business"), Boolean(grip));
    if (grip) {
      assert.ok(grip.roots.length >= 1 && grip.money.length >= 1);
      assert.ok(!readYearMarks(analysis)(grip.roots[0].year).some(({ id }) => id === "loss"));
    }
    add("돈과 쥘 힘(재다신약)", grip ? "해당" : "아님");
    add("먼저 챙길 곳", readBody(analysis).self?.part || "없음");
    add("음식 복", readKitchen(analysis) ? (readKitchen(analysis).earthRole ? "섞는 음식" : "천주만") : "없음");
    const kin = readKin(analysis);
    add("집안과 부모 덕", (kin.home.year > 0) + (kin.home.month > 0));
    add("배우자 덕", (kin.spouse.seat > 0) + (kin.spouse.star > 0));
    add("자녀 덕", (kin.children.seat > 0) + (kin.children.star > 0));
    add("형제와 동료 덕", kin.peers.value > 0 ? "반가움" : "아님");
    add("재물 그릇", readVessel(analysis) || "없음");
    // 풀이의 격국은 출산 날짜 점수와 같은 방법으로 잡는다.
    assert.equal(analysis.pattern.name, `${readPattern(analysis, patternTools)} 후보`);
    add("돈방석", gifts.seat ? "있음" : "없음");
    add("손재주", gifts.hands ? "있음" : "없음");
    add("밖이나 안", readOuting(analysis).side || "말하지 않음");
    add("맞는 취미", hobby.names[0].name);
    const marksOf = readYearMarks(analysis);
    for (const { year, name } of readSamjae(analysis).years) assert.ok(marksOf(year).some((mark) => mark.label === name));
    for (let offset = 0; offset < 10; offset += 1) {
      const marks = marksOf(new Date().getFullYear() + offset);
      assert.ok(marks.every(({ tone }) => ["good", "care", "change"].includes(tone)));
      add("한 해의 표시 수", marks.length);
    }
    assert.doesNotMatch(JSON.stringify(topics), /undefined|NaN|null|\[object/);
    const wealth = readWealth(analysis), children = readChildren(analysis), stars = readStars(analysis);
    // 재성이 토로 드러난 사람은 부동산, 재다신약은 사고팔거나 굴리는 쪽을 권하지 않는다.
    if (wealth.why.includes("재성이 곧 땅")) assert.match(wealth.lean, /부동산/);
    if (grip) assert.doesNotMatch(wealth.lean, /사고파는|굴리는/);
    add("돈의 모양", wealth.shape);
    add("재산", wealth.lean);
    add("자녀 노래", children.count);
    add("자녀 순서", children.order);
    add("조심할 곳", readBody(analysis).hazards.map(({ element }) => element).join("·") || "없음");
    for (const [name, key] of [["역마", "horse"], ["도화", "flower"], ["화개", "canopy"], ["천을귀인", "noble"], ["문창", "literary"]]) add(name, stars[key].seats.length ? "있음" : "없음");
    add("인연의 신호가 둘 이상인 해", readMeetingYears(analysis).filter(({ signs }) => signs.length > 1).length);
  }
}
charts.forEach((mine, index) => {
  const theirs = charts[(index * 37 + 11) % charts.length];
  const topics = readPairTopics(mine, theirs, "연인");
  topics.forEach(assertAddsNew);
  assert.doesNotMatch(JSON.stringify(topics), /undefined|NaN|null|\[object/);
  assert.equal(topics.some(({ id }) => id === "children"), mine.input.gender !== theirs.input.gender);
  add("둘 다 신호가 있는 해", topics[0].value.startsWith("두 사람 모두") ? "있음" : "없음");
  assert.deepEqual([...readPairTopics(mine, theirs, "친구")].map(({ id }) => id), ["bond", "timing"]);
  const { good, bad, apart, even, together } = readSharedLuck(mine, theirs);
  assert.equal(good.length + bad.length + even.length, together);
  assert.equal(new Set([...good, ...bad, ...apart].map(({ year }) => year)).size, good.length + bad.length + apart.length);
  add("두 일지의 충", readBond(mine, theirs).isClash ? "있음" : "없음");
  add("함께 좋은 해", good.length);
});
for (const [name, counts] of Object.entries(tally)) {
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, count]) => [key, (count / charts.length) * 100]);
  console.log(`${name}: ${rows.map(([key, rate]) => `${key} ${rate.toFixed(1)}%`).join(", ")}`);
  if (["재산", "자녀 노래", "자녀 순서", "맞는 취미"].includes(name)) assert.ok(rows[0][1] < 50, `${name}이 한쪽으로 몰립니다.`);
}

// 옛 책 점검표: 줄마다 상태가 있고, 앱의 주제가 모두 적혀 있어야 한다.
const checklist = readFileSync(new URL("../docs/book-checklist.md", import.meta.url), "utf8");
const rows = checklist.split("## 주제끼리")[0].split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| 보는 것")).map((line) => line.split("|").map((cell) => cell.trim()));
const states = {};
for (const row of rows) {
  assert.ok(row.length === 6 && ["말함", "채움", "계산만", "뺌", "미정"].includes(row[3]) && row[4], `점검표: ${row[1]}`);
  states[row[3]] = (states[row[3]] || 0) + 1;
}
const pairIds = readPairTopics(charts[0], charts[3], "연인").map(({ id }) => id);
for (const id of new Set([...charts.flatMap((chart) => [...readTopics(chart, terms)].map((topic) => topic.id)), ...pairIds])) assert.ok(checklist.includes(`\`${id}\``), `점검표에 없는 주제: ${id}`);
console.log(`옛 책 점검표 ${rows.length}줄: ${Object.entries(states).map(([key, count]) => `${key} ${count}`).join(", ")}`);

// 취미 표는 문서와 같아야 한다.
const ourDoc = readFileSync(new URL("../docs/our-harness.md", import.meta.url), "utf8");
for (const { names } of charts.map(readHobby)) for (const { name } of names) for (const word of name.split(/와 |과 /)) assert.ok(ourDoc.includes(word), `${word}: docs/our-harness.md에 없습니다.`);

const months = readMonths(charts[0], terms);
const today = new Date();
assert.ok(new Date(`${months[0].from}T00:00:00+09:00`) <= today && today < new Date(`${months[1].from}T23:59:59+09:00`));
assert.ok(months.length >= 12 && months.filter(({ isNow }) => isNow).length === 1 && months.at(-1).month === 12);

// 아이에게는 재산, 인연, 자녀를 말하지 않는다.
const thisYear = new Date().getFullYear();
// 삼재는 띠마다 세 해이고, 지지가 바뀌어도 잇따른다.
const samjaeYears = { 자: "인묘진", 축: "해자축", 인: "신유술", 묘: "사오미", 진: "인묘진", 사: "해자축", 오: "신유술", 미: "사오미", 신: "인묘진", 유: "해자축", 술: "신유술", 해: "사오미" };
for (const chart of charts) {
  const { years, isNow } = readSamjae(chart);
  assert.equal(years.map(({ year }) => "자축인묘진사오미신유술해"[(((year - 2020) % 12) + 12) % 12]).join(""), samjaeYears[chart.pillars.year.branch]);
  assert.ok(years[2].year >= thisYear && years[0].year <= thisYear + 9 && isNow === (years[0].year <= thisYear));
}

const child = await run({ service: "saju", input: { person: { name: "가나", birthDate: `${thisYear - 8}-05-15`, birthTime: "14:30", gender: "여성" } } });
assert.deepEqual(child.result.topics.map(({ id }) => id).filter((id) => ["wealth", "meeting", "children"].includes(id)), []);
console.log(`주제 점검 통과: 사주 ${charts.length}개`);
