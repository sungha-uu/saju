# 서버용 계산 엔진

`saju-engine.mjs`는 웹 앱의 계산·풀이 파일(`app.js`, `reading*.js`)과 `docs/`의 풀이 기준을 그대로 불러 쓴다. 규칙을 여기에 복사하지 않으므로, 규칙 파일을 고치면 엔진 결과도 함께 바뀐다.

```
echo '{"service":"saju","input":{"person":{...},"question":""}}' | node server/saju-engine.mjs
```

- `service`: `saju`, `compatibility`(`partner`, `relation` 추가), `daily`(`focus` 추가)
- `person`: `name`, `birthDate`(YYYY-MM-DD), `birthTime`(HH:MM, 모르면 빈 값), `gender`, `calendar`(양력/음력), `leapMonth`
- `voice`: `taero`(태로선생) 또는 `soro`(소로, 기본). 계산은 같고 풀이의 말투만 다르다. `saju`에서는 `person.name`이 두 글자에서 다섯 글자의 한글이면 이름 초성의 오행도 풀이 자료에 넣는다.
- 출력: `result`(화면용 값), `prompt`(웹 GPT용), `interpretPrompt`(서버의 Claude용)
- `daily`의 `result.today`는 연·월·일진이고, 사람을 넣으면 기둥마다 `meets`(`letters`: 천간·지지의 `element`, `tenGod`, `group`, `role`(용신·희신·기신 또는 빈 값), `clashes`, `unions`: 부딪히거나 어울리는 내 자리, `levels`)가 붙는다. `result.signs`(`name`, `good`, `reason`)는 오늘을 부르는 말, `result.lucky`(`element`, `numbers`, `role`)는 행운의 숫자다. `result.hours`는 오늘의 열두 시각(`from`, `to`, `pillar`, `isPast`, `isNow`, `pick`(AI가 권하는 때 `good`, 말리는 때 `bad`), `meets`, `levels`)이다.
- `ask`(선택, 모든 `service`): 결과 아래에서 받은 질문. `{ question(500자까지), reading(앞서 들려준 풀이), asked: [{ question, answer }](오래된 것부터), at: "YYYY-MM-DDTHH:MM"(결과를 낸 한국 시각) }`. 나머지 입력은 결과를 낼 때와 같게 보낸다. 있으면 `at`의 시각으로 다시 계산하고, `interpretPrompt`는 그 질문에만 답하는 프롬프트가 된다. 답의 첫 줄은 `## 답`이다. `reading`과 `asked`의 길이는 제한하지 않는다. `naming`은 `kept: [{ name, hanja }]`(성 뺀 이름)와 `given: ["하온"]`, `birthday`는 `pick: { date, start }`를 함께 받는다. 기준은 `docs/question-rules.md`.
- `saju`와 `compatibility`의 `result.topics`: 더 보는 주제. `[{ id, title, method, lead, lines, value, basis }]`. `method`는 전통, 우리 방식, 민속 가운데 하나인 시험용 표시이고, `server/saju-engine.mjs`의 `showMethodTags`를 끄면 값이 없어지니 없으면 표시하지 않는다. 풀이 글에서는 주제 끝에 "〔우리 방식〕"으로 시작하는 줄로 온다. `lead`(쉬운 한 문장, 짚을 것이 없으면 빈 값)와 `lines`(까닭)는 화면에, `value`는 AI 자료에 쓴다. `saju`의 `result.sewoon[].marks`는 그해에 드는 운 `[{ id, label, tone, text }]`이고 삼재가 맨 앞이다. `tone`은 good(좋음), care(조심), change(좋고 나쁨이 아닌 변화)이고 그해 전체의 판정(`flow`)과는 따로다. `id`가 `samjae`인 것은 민간 풍속이라고 화면에 밝힌다. `result.months`는 지금 절기의 달부터 내년 12월까지 `[{ year, month, from(절기가 드는 날), pillar, meets, flow, isNow }]`이고 `meets`와 `flow`는 대운, 세운과 같다. `topics`의 `grip`(돈과 쥘 힘, 재다신약만), `gift`(돈방석과 손재주)는 해당하는 사람에게만 있고, `grip`이 있는 사람은 `marks`에 돈 들어옴(change), 돈 운(good), 쥘 힘(good)이 붙고 손재수가 빠진다. 만 19세가 안 되면 재산, 돈과 쥘 힘, 돈방석, 인연, 자녀가 빠지고, 궁합은 `relation`이 연인, 부부, 썸일 때만 있다. 기준은 `docs/topics.md`.
- 입력 오류는 `{ ok: false, code, message }`이고, `message`는 사용자에게 그대로 보여 줘도 되는 문장이다.

요청이 이어지는 서버에서는 `node server/worker.mjs`를 켜 두고 한 줄에 `{"id","service","input"}` 하나씩 넣는다. 답도 한 줄씩 같은 `id`로 나온다.

점검: `node scripts/check-engine.mjs`, 더 보는 주제는 `node scripts/check-topics.mjs`, 작명은 `node scripts/check-naming.mjs`, 앞 버전과 달라진 답은 `node scripts/check-answers.mjs`

## 작명과 출산 날짜

인명용 한자 자료가 필요하다. `data/private/naming-hanja.json`에 두거나 환경 변수 `SAJU_NAMING_DATA`에 절대 경로를 넣는다. 없으면 이 두 기능만 `naming_data` 오류를 내고 나머지는 그대로 된다. 기준은 `docs/naming-rules.md`.

공통 입력

- `surname`(필수): `{ "hangul": "김", "hanja": "金" }`. `hanja`를 비우면 가장 흔한 한자를 쓴다. 고를 수 있는 한자는 결과의 `surnameChoices`에 있다.
- `options`(선택): `initial`(초성), `vowel`(모음), `strokes`(획수), `rare`(덜 쓰는 한자도 찾기)는 기본 `false`. `basis`는 `unhae`(기본, 작명소 방식) 또는 `haerye`(해례본).

`naming`: `person`의 `birthDate` 필수, `birthTime`·`gender`는 비워도 된다. 결과의 `names`는 최대 12개, `counts`는 조건별로 남는 한자 수, `nameCount`는 맞는 이름 소리 수, `hints`는 후보가 5개보다 적을 때 풀면 늘어나는 조건이다.

`naming`의 선택 입력: `seed`(정수, 주면 무작위), `exclude`(이미 본 이름 소리, 최대 1000개), `initials`(이 초성이 하나라도 들어간 이름만, 예 `["ㅇ","ㅎ"]`). 결과의 `initials`는 `good`(용신)·`okay`(해롭지 않음)·`avoid`(피함)이고, 더 보여 줄 이름이 없으면 `names`가 비고 `exhausted`가 `true`다. 이름마다 `grade`가 붙는다.

`namecheck`: `naming` 입력에 `givenNames`(성을 뺀 한글 한두 글자, 최대 20개)를 더한다. 결과의 `checks`는 적은 순서대로 `given`, `grade`(좋음·보통·아쉬움, 한자가 없으면 `null`), `reasons`, `names`(좋은 순 최대 5개, `grade`·`reasons` 포함), `alternatives`(한 글자만 바꿔 좋음이 되는 이름 소리), `message`(한자를 못 찾았을 때)다. 한 글자 이름은 `strokes`가 비고 `strokesGood`이 `null`이다.

`birthday`: `dueDate` 필수(오늘 13일 전부터 300일 뒤까지). `gender`, `allHours`(밤·새벽 포함), `includeEarly`(의사가 37~38주로 정함), `includeLate`(의사와 41주를 상의함), `parents: { father, mother }`(각각 `{ birthDate, birthTime, calendar, leapMonth }`, 한 사람만 있어도 됨)는 선택. 결과의 `notice`는 항상 화면에 보여야 한다. `calendar`는 61일(`zone`, `score`; 견주지 않는 날은 `null`), `best`는 추천 다섯 날이며 날마다 `times`(좋은 시간 3개)와 `naming`(이름 5개)이 있다. `others`는 점수가 있는 나머지 날을 날짜 순서로 담고, 모양은 `best`와 같지만 `times`에 `reasons`, `elements`, `classic`이 없다. 조건을 모두 켜면 전체 응답이 약 500KB까지 커지므로 저장할 때는 빼도 된다. 시간마다 `{ score, met, total, parts: [{ id, label, points, max: 10, met, detail, how }] }`이고, `met`는 8점 이상인 항목 수, `total`은 센 항목 수(부모가 없으면 9), `score`는 100점으로 맞춘 값이다. 결과의 `scoreVersion`은 2, `scoreRule`은 화면에 적을 설명, `parents`는 견준 사람(`["아빠", "엄마"]`)이며 부모 생일은 돌려주지 않는다.
