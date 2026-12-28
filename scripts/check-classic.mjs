// 고전 기준 계산 점검: node scripts/check-classic.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const source = ["reading-data.js", "reading-sayings.js", "reading.js", "classic.js", "app.js"].map(read).join("\n").replace(/\ninit\(\);\s*$/, "\n");
const app = vm.runInNewContext(`${source}\n({ climateGods, readClassic, readFlow, judgeElement, stems, branches, stemInfo, branchInfo, parsePillar })`, { Intl, Date, console });
const plain = (value) => JSON.parse(JSON.stringify(value));

const stemNames = plain(app.stems).map(([name]) => name);
const branchNames = plain(app.branches).map(([name]) => name);
const hanja = Object.fromEntries([..."甲乙丙丁戊己庚辛壬癸"].map((char, index) => [stemNames[index], char]));
assert.deepEqual(Object.keys(app.climateGods), stemNames);
for (const [stem, months] of Object.entries(app.climateGods)) {
  assert.deepEqual(Object.keys(months).sort(), [...branchNames].sort(), stem);
  for (const [branch, [first, next, quote]] of Object.entries(months)) {
    assert.ok(stemNames.includes(first) && [...next].every((item) => stemNames.includes(item) && item !== first), `${stem}${branch}`);
    for (const item of [first, ...next]) assert.ok(quote.includes(hanja[item]), `${stem}${branch}: 인용한 구절에 ${item}이 없음`);
  }
}

// 대운과 세운의 판정: 두 글자가 모두 반가우면 좋음, 모두 부담이면 나쁨이고 까닭에 깨진 글이 없어야 한다.
for (const text of ["갑자 병인 무진 임자", "경오 임오 병오 갑오", "신유 정유 을축 "]) {
  const [year, month, day, hour] = text.split(" ").map((item) => (item ? app.parsePillar(item) : null));
  const dayMaster = app.stemInfo(day.stem), { gods } = app.readClassic(dayMaster, { year, month, day, hour });
  for (let index = 0; index < 60; index += 1) {
    const pillar = { stem: stemNames[index % 10], branch: branchNames[index % 12] };
    const flow = plain(app.readFlow(pillar, dayMaster, { year, month, day, hour }, gods));
    assert.ok(Math.abs(flow.level) <= 1 && flow.label && flow.reasons.length, `${text} ${pillar.stem}${pillar.branch}`);
    assert.doesNotMatch(flow.reasons.join(" "), /undefined|NaN|\(\)/);
    const verdicts = [pillar.stem, app.branchInfo(pillar.branch).hidden[0]].map((stem) => app.judgeElement(gods, app.stemInfo(stem).element).verdict);
    if (verdicts.every((verdict) => verdict === "반가움")) assert.equal(flow.label, "좋음");
    if (verdicts.every((verdict) => verdict === "부담")) assert.equal(flow.label, "나쁨");
    if (flow.tilt) assert.ok(flow.label === "보통" && verdicts.includes("반가움") && verdicts.includes("부담"));
  }
}

// 약한 갑목에게 무인은 흙이 부담, 나무가 반가움이고 나무가 흙을 누르므로 보통이되 좋은 쪽이 더 세다.
{
  const [year, month, day, hour] = ["신유", "정유", "갑술", "경오"].map(app.parsePillar);
  const dayMaster = app.stemInfo(day.stem), { gods, strength } = app.readClassic(dayMaster, { year, month, day, hour });
  const read = (text) => app.readFlow(app.parsePillar(text), dayMaster, { year, month, day, hour }, gods);
  assert.equal(strength.label, "약한 편");
  assert.deepEqual([read("무인").label, read("무인").tilt], ["보통", 1]);
  assert.match(read("무인").reasons[0], /좋은 쪽이 더 셉니다/);
}

const chart = (text) => {
  const [year, month, day, hour] = text.split(" ").map((item) => (item ? app.parsePillar(item) : null));
  return plain(app.readClassic(app.stemInfo(day.stem), { year, month, day, hour }));
};
// 겉에 없는 수는 0개로 세고, 진 속의 계를 짚는다.
const hidden = chart("병오 임진 무오 병진").elements.find(({ element }) => element === "금");
assert.deepEqual([hidden.count, hidden.onlyHidden], [0, false]);
const water = chart("병오 갑진 무오 병진").elements.find(({ element }) => element === "수");
assert.deepEqual([water.count, water.onlyHidden, water.hidden.map(({ branch, stem }) => branch + stem)], [0, true, ["진계", "진계"]]);
assert.equal(chart("갑인 병인 갑인 갑자").strength.label, "강한 편");
assert.equal(chart("경신 경진 병신 기축").strength.label, "약한 편");

// 『천리명고』의 표: 관성은 무엇이 많아서 강하고 약한지에 따라 갈린다. 두 기준이 반대여도 힘으로 정한다.
const verdictsOf = (text) => { const { gods } = chart(text); return Object.fromEntries(["목", "화", "토", "금", "수"].map((element) => [element, app.judgeElement(gods, element).verdict])); };
assert.deepEqual(verdictsOf("임자 임자 갑자 병인"), { 목: "부담", 화: "반가움", 토: "반가움", 금: "부담", 수: "부담" });
assert.deepEqual(verdictsOf("갑인 병인 갑인 갑자"), { 목: "부담", 화: "반가움", 토: "반가움", 금: "반가움", 수: "부담" });
assert.deepEqual(verdictsOf("병오 갑오 갑오 병인"), { 목: "반가움", 화: "부담", 토: "부담", 금: "반가움", 수: "반가움" });
assert.deepEqual(verdictsOf("무술 기미 갑진 무진"), { 목: "반가움", 화: "부담", 토: "부담", 금: "부담", 수: "반가움" });

let total = 0;
const labels = {};
for (const year of [0, 13, 26, 39, 52]) for (const month of [1, 14, 27, 40, 53]) for (let day = 0; day < 60; day += 1) for (const hour of [3, 28, 41, 58]) {
  const name = (index) => stemNames[index % 10] + branchNames[index % 12];
  const result = chart([year, month, day, hour].map(name).join(" "));
  assert.equal(result.elements.reduce((sum, { count }) => sum + count, 0), 8);
  labels[result.strength.label] = (labels[result.strength.label] || 0) + 1;
  total += 1;
}
console.log(`고전 기준 점검 통과: 조후 120칸, 사주 ${total}개, 강약 ${JSON.stringify(labels)}`);
