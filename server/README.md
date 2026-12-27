# 서버용 계산 엔진

`saju-engine.mjs`는 웹 앱의 계산·풀이 파일(`app.js`, `reading*.js`)과 `docs/`의 풀이 기준을 그대로 불러 쓴다. 규칙을 여기에 복사하지 않으므로, 규칙 파일을 고치면 엔진 결과도 함께 바뀐다.

```
echo '{"service":"saju","input":{"person":{...},"question":""}}' | node server/saju-engine.mjs
```

- `service`: `saju`, `compatibility`(`partner`, `relation` 추가), `daily`(`focus` 추가)
- `person`: `name`, `birthDate`(YYYY-MM-DD), `birthTime`(HH:MM, 모르면 빈 값), `gender`, `calendar`(양력/음력), `leapMonth`
- 출력: `result`(화면용 값), `prompt`(웹 GPT용), `interpretPrompt`(서버의 Claude용)
- 입력 오류는 `{ ok: false, code, message }`이고, `message`는 사용자에게 그대로 보여 줘도 되는 문장이다.

점검: `node scripts/check-engine.mjs`
