// 서버용 엔진 점검: node scripts/check-engine.mjs
import assert from "node:assert/strict";
import { rulesVersionProblems } from "../server/rules-version.mjs";
import { InputError, run, withHanja } from "../server/saju-engine.mjs";

const person = { name: "가나다", birthDate: "1990-05-15", birthTime: "14:30", gender: "남성" };
assert.deepEqual(rulesVersionProblems(), []);

const cases = [
  ["saju", { person, question: "이직해도 될까요?" }],
  ["saju", { person: { ...person, birthTime: "", calendar: "음력", leapMonth: true } }],
  ["compatibility", { person, partner: { birthDate: "1992-03-01", gender: "여성", calendar: "음력" }, relation: "친구" }],
  ["daily", { person, focus: "돈" }],
  ["daily", { zodiac: "용" }],
];
for (const [service, input] of cases) {
  const answer = await run({ service, input });
  assert.ok(answer.ok);
  assert.doesNotMatch(JSON.stringify(answer), /undefined|NaN|\[object/);
  assert.match(answer.prompt, /HTML 문서/);
  assert.doesNotMatch(answer.interpretPrompt, /HTML 문서를 별도 파일/);
  assert.match(answer.interpretPrompt, /<rules file="sayings-harness.md">/);
}
const { result } = await run({ service: "saju", input: { person } });
assert.deepEqual(result.pillars.map((pillar) => pillar.stem + pillar.branch), ["경오", "신사", "경진", "계미"]);
// 이름의 오행: 작명소가 널리 쓰는 초성 기준을 쓰고, 한글 이름이 아니면 이름을 풀이에 쓰지 않는다.
const named = async (name) => (await run({ service: "saju", input: { person: { ...person, name } } })).interpretPrompt.match(/\[이름의 오행\][\s\S]*?(?=\n\n)/)?.[0];
const lines = await named("가나 다");
assert.match(lines, /가\(ㄱ\) 목, 나\(ㄴ\) 화, 다\(ㄷ\) 화/);
assert.match(lines, /^목: 이름의 가\. 이 사람에게 재성\. .+ → /m);
assert.match(lines, /^화: 이름의 나, 다\. 이 사람에게 관성\. .+ → /m);
assert.match(await named("하마"), /하\(ㅎ\) 토, 마\(ㅁ\) 수/);
for (const name of ["", "Kim", "김", "가나다라마바"]) assert.equal(await named(name), undefined);
// 오늘의 운세: 오늘 값만 넘기고 평생의 흐름은 넘기지 않는다.
const daily = await run({ service: "daily", input: { person } });
const { today, hours, lucky } = daily.result;
assert.ok(today.length === 3 && today.every(({ meets }) => meets.letters.length === 2 && meets.levels.전체운));
assert.ok(hours.length === 12 && hours.filter(({ isNow }) => isNow).length <= 1);
assert.equal(lucky.numbers.length, 2);
assert.match(daily.interpretPrompt, /\[오늘의 기운\][\s\S]+오늘을 부르는 말: [\s\S]+\[오늘의 시간대\]/);
assert.doesNotMatch(daily.interpretPrompt.split("[풀이 기준 문서]")[0], /대운: |세운: |인생 흐름\]/);

assert.equal(withHanja("수 기운(목)이 들어올 수 있습니다. 화가 부족합니다."), "수(水) 기운(木)이 들어올 수 있습니다. 화(火)가 부족합니다.");

const bad = [
  ["date_not_found", { person: { ...person, birthDate: "2026-02-31" } }],
  ["leap_month", { person: { ...person, calendar: "음력", leapMonth: true, birthDate: "1991-05-15" } }],
  ["gender", { person: { ...person, gender: "" } }],
  ["birth_date", { person: { ...person, birthDate: "../../etc" } }],
  ["too_long", { person, question: "가".repeat(501) }],
];
for (const [code, input] of bad) await assert.rejects(run({ service: "saju", input }), (error) => error instanceof InputError && error.code === code);
console.log(`엔진 점검 통과: 정상 ${cases.length}건, 입력 오류 ${bad.length}건`);
