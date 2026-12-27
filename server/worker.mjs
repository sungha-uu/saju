// 켜 둔 채로 쓰는 계산 엔진. 요청마다 Node를 새로 띄우는 시간을 없앤다.
// 표준 입력 한 줄에 {"id","service","input"}을 받으면 표준 출력 한 줄로 {"id", ...엔진의 답}을 낸다.
// 준비되면 {"ready":true}를 먼저 낸다. 규칙이 바뀌면 이 프로세스를 새로 띄운다.
import { createInterface } from "node:readline";
import { InputError, run } from "./saju-engine.mjs";

const send = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);

send({ ready: true });
for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  let id = null;
  try {
    const request = JSON.parse(line);
    id = request?.id ?? null;
    send({ id, ...(await run(request)) });
  } catch (error) {
    if (error instanceof InputError) send({ id, ok: false, code: error.code, message: error.message });
    else if (error instanceof SyntaxError && id === null) send({ id, ok: false, code: "invalid_json", message: "입력 형식이 올바르지 않습니다." });
    else {
      // 입력 내용이 로그에 남지 않게 오류 이름만 적는다.
      console.error(error?.name || "Error");
      send({ id, ok: false, code: "internal", message: "계산 중 문제가 생겼습니다." });
    }
  }
}
