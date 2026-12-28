// 규칙을 고쳐 답이 달라진 곳 찾기: node scripts/check-answers.mjs
// 가상 인물의 답을 앞 버전에서 남긴 값(scripts/answers.json)과 견준다. 달라졌으면 --stamp로 바뀐 항목을 docs/answer-changes.md에 적고 까닭을 채운다.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { readRulesVersion } from "../server/rules-version.mjs";
import { topicTools } from "../server/saju-engine.mjs";

const answersPath = new URL("answers.json", import.meta.url), changesPath = new URL("../docs/answer-changes.md", import.meta.url);
const missing = "(까닭을 적으세요)";
// 해가 바뀌어도 같은 값이 나오도록 시계를 멈춘다.
const now = Date.parse("2027-03-01T12:00:00+09:00");
// 지어낸 생일이다. 성별, 시를 모르는 사람, 힘이 약한 사람과 강한 사람, 아이가 섞여 있다.
const people = [
  ["1962-01-14", "05:30", "남성"], ["1968-07-21", "", "여성"], ["1974-03-08", "13:30", "여성"], ["1979-10-30", "21:30", "남성"],
  ["1983-05-15", "09:30", "남성"], ["1987-08-26", "", "남성"], ["1991-05-15", "07:30", "여성"], ["1994-11-03", "17:30", "여성"],
  ["1998-02-19", "23:10", "남성"], ["2001-06-12", "11:30", "여성"], ["2004-12-24", "", "남성"], ["2018-04-17", "15:30", "여성"],
];

const app = await topicTools(now);
const terms = await app.loadJieTerms();
const answers = {};
for (const [birthDate, birthTime, gender] of people) {
  const analysis = await app.analyzeAt({ birthDate, birthTime, gender });
  const { gods, elements } = analysis.classic;
  const marksOf = app.readYearMarks(analysis);
  const items = {
    "오행의 반가움과 부담": elements.map(({ element, count }) => `${element} ${count}개 ${app.judgeElement(gods, element).verdict}`).join(", "),
    "타고난 힘": analysis.classic.strength.label,
    "대운": analysis.daewoon.cycles.filter(({ pillar }) => pillar).map(({ pillar }) => `${pillar} ${app.readFlow(app.parsePillar(pillar), analysis.dayMaster, analysis.pillars, gods).label}`).join(", "),
    "세운": Array.from({ length: 10 }, (_, index) => 2027 + index).map((year) => `${year} ${app.readFlow(app.yearGanji(year), analysis.dayMaster, analysis.pillars, gods).label}`).join(", "),
    "해마다의 표시": Array.from({ length: 10 }, (_, index) => 2027 + index).map((year) => `${year} ${marksOf(year).map(({ label, tone }) => `${label}(${tone})`).join("·") || "없음"}`).join(", "),
  };
  for (const { title, paragraphs } of app.describe(analysis).family) items[`관운과 가족: ${title}`] = paragraphs.join(" ");
  for (const { id, title, lead, value } of app.readTopics(analysis, terms)) {
    items[`${title}(${id})`] = value;
    if (lead) items[`${title}(${id})의 첫 문장`] = lead;
  }
  answers[`${birthDate} ${birthTime || "시 모름"} ${gender}`] = items;
}

const before = existsSync(answersPath) ? JSON.parse(readFileSync(answersPath, "utf8")) : { answers };
const changes = {};
for (const person of new Set([...Object.keys(before.answers), ...Object.keys(answers)])) {
  const old = before.answers[person] ?? {}, next = answers[person] ?? {};
  for (const item of new Set([...Object.keys(old), ...Object.keys(next)])) if (old[item] !== next[item]) (changes[item] ??= []).push({ person, old: old[item] ?? "없음", next: next[item] ?? "없음" });
}
for (const [item, list] of Object.entries(changes)) {
  console.log(`바뀜: ${item} (${people.length}명 가운데 ${list.length}명)`);
  for (const { person, old, next } of list.slice(0, 2)) console.log(`  ${person}\n    앞: ${old}\n    뒤: ${next}`);
}

const { version } = readRulesVersion();
const intro = "# 답이 달라진 기록\n\n규칙을 고칠 때 가상 인물 열두 명의 답이 앞 버전과 어디서 달라졌는지 적는다. 항목은 `node scripts/check-answers.mjs --stamp`가 찾아 적고, 까닭은 고친 사람이 적는다. 뜻하지 않게 바뀐 항목이면 까닭을 지어내지 말고 규칙을 고친다.\n";
let doc = existsSync(changesPath) ? readFileSync(changesPath, "utf8").replace(/\r\n/g, "\n") : intro;
if (process.argv.includes("--stamp")) {
  const names = Object.keys(changes);
  if (names.length) {
    if (!doc.includes(`\n## ${version}\n`)) doc = doc.replace(/\n(?=## )|$/, (end) => `\n## ${version}\n\n${end}`);
    const [, section] = doc.match(new RegExp(`\\n## ${version.replace(".", "\\.")}\\n([\\s\\S]*?)(?=\\n## |$)`));
    const added = names.filter((name) => !section.includes(`- **${name}**`)).map((name) => `- **${name}** ${changes[name].length}명: ${missing}`);
    doc = doc.replace(`\n## ${version}\n${section}`, () => `\n## ${version}\n\n${[section.trim(), ...added].filter(Boolean).join("\n")}\n`);
    writeFileSync(changesPath, doc);
  }
  writeFileSync(answersPath, `${JSON.stringify({ version, answers }, null, 1)}\n`);
} else if (Object.keys(changes).length) {
  console.error(`답이 달라진 항목이 ${Object.keys(changes).length}개입니다. 뜻한 것이면 node scripts/check-answers.mjs --stamp를 실행하고 docs/answer-changes.md에 까닭을 적으세요.`);
  process.exit(1);
}
if (doc.includes(missing)) {
  console.error("docs/answer-changes.md에 까닭이 비어 있는 항목이 있습니다.");
  process.exit(1);
}
console.log(`답 견주기 통과: 가상 인물 ${people.length}명, 규칙 ${version}`);
