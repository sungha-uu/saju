// 규칙 버전 점검: node scripts/check-rules-version.mjs
// 규칙을 고친 뒤에는 docs/sayings-harness.md의 기록 맨 위에 새 버전을 적고 --stamp로 지문을 남긴다.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { harnessPath, readRulesVersion, rulesFingerprint, rulesVersionProblems } from "../server/rules-version.mjs";

if (process.argv.includes("--stamp")) {
  const { version, stampedVersion, stamp } = readRulesVersion();
  const next = rulesFingerprint();
  if (next !== stamp && version === stampedVersion) {
    console.error(`규칙이 바뀌었지만 버전이 ${version} 그대로라 지문을 남기지 않았습니다. 기록 맨 위에 새 버전을 먼저 적으세요.`);
    process.exit(1);
  }
  const path = join(dirname(fileURLToPath(import.meta.url)), "..", harnessPath);
  writeFileSync(path, readFileSync(path, "utf8").replace(/<!-- 규칙 지문 .* -->/, `<!-- 규칙 지문 ${version} ${next} -->`));
}
const problems = rulesVersionProblems();
problems.forEach((problem) => console.error(problem));
if (problems.length) process.exit(1);
console.log(`규칙 버전 ${readRulesVersion().version} 점검 통과`);
