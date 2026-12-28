// 풀이 규칙의 버전. 기준은 docs/sayings-harness.md 맨 위의 "규칙 버전" 절이다.
// 규칙이 바뀌었는지는 아래 파일과 AI 지시문의 지문으로 가린다.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
export const harnessPath = "docs/sayings-harness.md";

const versionSection = /## 규칙 버전\n[\s\S]*?(?=\n## )/;
const ruleFiles = ["docs/our-harness.md", "docs/reading-rules.md", "docs/naming-rules.md", "docs/question-rules.md", "reading.js", "classic.js", "topics.js", "reading-data.js", "reading-sayings.js", "server/name-elements.mjs", "naming/birth-score.js"];
const instructionNames = ["appReportInstructions", "soroVoice", "taeroVoice", "counselorTone", "methodNote", "sajuFields", "compatibilityFields", "evidenceNote", "nameNote", "dailyInstructions", "answerInstructions", "followUpNote", "sajuAnswerNote", "compatibilityAnswerNote", "dailyAnswerNote", "nameAnswerNote", "dayAnswerNote"];

// AI에 넘길 때 쓴다. 버전 기록은 풀이 기준이 아니므로 뺀다.
export function withoutVersionSection(doc) {
  return doc.replace(/\r\n/g, "\n").replace(versionSection, "").replace(/\n{3,}/g, "\n\n");
}

export function readRulesVersion(doc = read(harnessPath)) {
  const section = doc.replace(/\r\n/g, "\n").match(versionSection)?.[0] ?? "";
  const history = [...section.matchAll(/^\| (\d+\.\d+) \| (\d{4}-\d{2}-\d{2}) \| (.+) \|$/gm)].map(([, version, date, change]) => ({ version, date, change }));
  const [, stampedVersion, stamp] = section.match(/^<!-- 규칙 지문 (\d+\.\d+) ([0-9a-f]{12}) -->$/m) ?? [];
  if (!history.length || !stamp) throw new Error(`${harnessPath}의 "규칙 버전" 절을 읽을 수 없습니다.`);
  return { ...history[0], history, stampedVersion, stamp };
}

export function rulesFingerprint() {
  const engine = read("server/saju-engine.mjs");
  const instructions = instructionNames.map((name) => {
    const text = engine.match(new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`))?.[1];
    if (text === undefined) throw new Error(`server/saju-engine.mjs에서 ${name}을 찾을 수 없습니다. 이름을 바꿨다면 server/rules-version.mjs도 고치세요.`);
    return text;
  });
  const app = read("app.js");
  const functions = ["periodText", "flowText", "verdictPrompt", "cautionText", "lifeFlowPrompt", "todaySigns", "luckyNumbers", "analyzeToday", "todayPrompt", "buildDailyPrompt"].map((name) => {
    const source = app.match(new RegExp(`\\nfunction ${name}\\([\\s\\S]*?\\n}\\n`))?.[0];
    if (!source) throw new Error(`app.js에서 ${name}를 찾을 수 없습니다. 이름을 바꿨다면 server/rules-version.mjs도 고치세요.`);
    return source;
  });
  const parts = [withoutVersionSection(read(harnessPath)), ...ruleFiles.map(read), ...instructions, ...functions];
  return createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 12);
}

const isNewer = (a, b) => {
  const [aMajor, aMinor] = a.split(".").map(Number);
  const [bMajor, bMinor] = b.split(".").map(Number);
  return aMajor > bMajor || (aMajor === bMajor && aMinor > bMinor);
};

// 규칙이 바뀌었는데 버전이 그대로면 문제를 돌려준다.
export function rulesVersionProblems() {
  const { version, history, stampedVersion, stamp } = readRulesVersion();
  const problems = [];
  history.slice(1).forEach((item, index) => {
    if (!isNewer(history[index].version, item.version)) problems.push(`규칙 버전 기록의 순서가 맞지 않습니다: ${history[index].version}, ${item.version}`);
  });
  if (stamp !== rulesFingerprint()) {
    problems.push(
      isNewer(version, stampedVersion)
        ? `규칙 버전 ${version}의 지문이 없습니다. node scripts/check-rules-version.mjs --stamp를 실행하세요.`
        : `규칙이 바뀌었는데 버전이 ${version} 그대로입니다. ${harnessPath}의 기록 맨 위에 새 버전을 적고 node scripts/check-rules-version.mjs --stamp를 실행하세요.`,
    );
  } else if (version !== stampedVersion) problems.push(`규칙은 그대로인데 버전만 ${stampedVersion}에서 ${version}(으)로 바뀌었습니다.`);
  return problems;
}
