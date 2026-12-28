# Saju Agent Guide

이 프로젝트는 사주, 궁합, 운세 등을 오락 목적으로 제공하는 정적 웹 대시보드다. 변경 전 `docs/`, 데이터 파일, 계산 스크립트와 UI 구조를 확인한다. 결과는 과학적 사실이나 전문 상담이 아니라 오락용 해석임을 유지한다. 변경 후 주요 입력 흐름과 모바일 화면을 검증한다.

상담에서 들은 말을 풀이 규칙으로 추가할 때는 `docs/sayings-harness.md`의 순서를 따르고 `node scripts/check-sayings.mjs`로 점검한다. 풀이 규칙이나 AI 지시문을 고치면 같은 문서의 "규칙 버전" 기록에 새 버전을 더하고 `node scripts/check-rules-version.mjs --stamp`를 실행한다. 저장소가 공개이므로 개인의 이름, 생년월일, 사주는 적지 않는다.

작명과 출산 날짜 고르기의 규칙은 `docs/naming-rules.md`를 따르고 `node scripts/check-naming.mjs`로 점검한다. 인명용 한자 자료(`data/private/`)는 공개 저장소에 올리지 않는다. 성명 한자 오행 분석을 작업할 때는 `docs/name-five-elements-plan.md`를 기준으로 한다. 인명용 한자 여부와 전통 성명학 해석을 분리하고, 자원오행·음령오행·수리오행 등 유파별 규칙을 하나의 표준처럼 합치지 않는다.

## `#마스터` 호출

사용자 요청이 `#마스터`로 시작하면 `D:\WorkSpace\Codex\_MasterAgent\MASTER_PROTOCOL.md` 형식으로 마스터 스레드 `019eb6c7-f75d-7971-89ee-586e4b5fc1e1`에 전달한다. 직접 전달할 수 없으면 전달용 요약을 사용자에게 제공한다.

풀이에 새 주제를 더할 때는 `docs/topics.md`의 표에 먼저 적고 근거를 찾은 뒤 `topics.js`에 만들고 `node scripts/check-topics.mjs`로 점검한다.
