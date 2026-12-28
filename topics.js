// 사람들이 재미로 찾아 읽는 주제를 사주 데이터에서 뽑는다. 주제 목록과 근거는 docs/topics.md.
// 여기서는 값과 까닭만 만든다. 어떻게 말할지는 docs/sayings-harness.md의 "더 보는 주제"에 있다.

const topicStems = "갑을병정무기경신임계";
const topicBranches = "자축인묘진사오미신유술해";
const triads = [["신자진", "유", "인", "진"], ["해묘미", "자", "사", "미"], ["인오술", "묘", "신", "술"], ["사유축", "오", "해", "축"]];
const topicSeats = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };
const literaryBranches = { 갑: "사", 을: "오", 병: "신", 정: "유", 무: "신", 기: "유", 경: "해", 신: "자", 임: "인", 계: "묘" };
const elementOrgans = { 목: "간·쓸개·눈", 화: "심장·소장·혀", 토: "비장·위·입", 금: "폐·대장·코", 수: "신장·방광·귀" };
const elementHazards = { 목: "나무와 높은 곳", 화: "불과 더위", 토: "산길과 공사장", 금: "칼과 기계, 차", 수: "물가와 빙판" };
const elementTokens = { 목: "청색, 동쪽, 3과 8", 화: "적색, 남쪽, 2와 7", 토: "황색, 가운데, 5와 10", 금: "백색, 서쪽, 4와 9", 수: "흑색, 북쪽, 1과 6" };

// 자식을 뜻하는 오행이 태어난 시의 지지에서 십이운성의 어디인지 보고 센다. 『자평진전』의 방법대로 음간도 양간의 순서를 쓴다.
const growthStages = ["장생", "목욕", "관대", "임관", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
const growthStart = { 목: "해", 화: "인", 토: "인", 금: "사", 수: "신" };
const childCounts = { 장생: 4, 목욕: 2, 관대: 3, 임관: 3, 제왕: 5, 쇠: 2, 병: 1, 사: 0, 묘: 0, 절: 1, 태: 1, 양: 1 };

// 달의 기둥. 해의 천간에서 인월(2월)의 천간을 얻는 전통 방법(오호둔)이다. 1월은 아직 앞 해의 축월이다.
function monthGanji(year, month) {
  const yearStem = topicStems.indexOf(yearGanji(month === 1 ? year - 1 : year).stem);
  const order = (month + 10) % 12;
  return makePillar(topicStems[((yearStem % 5) * 2 + 2 + order) % 10], topicBranches[(order + 2) % 12]);
}

// 이번 달부터 내년 12월까지
function readMonths({ dayMaster, pillars, classic }) {
  const now = new Date();
  const first = now.getMonth() + 1;
  return Array.from({ length: 25 - first }, (_, index) => {
    const year = now.getFullYear() + Math.floor((first - 1 + index) / 12), month = ((first - 1 + index) % 12) + 1;
    const pillar = monthGanji(year, month);
    const { letters, clashes } = readPeriod(pillar, dayMaster, pillars, classic.gods);
    const moves = clashes.filter((seat) => ["월지", "일지"].includes(seat));
    return { year, month, pillar: `${pillar.stem}${pillar.branch}`, label: readFlow(pillar, dayMaster, pillars, classic.gods).label, groups: letters.map(({ group }) => group), moves };
  });
}

const topicAge = (analysis, year) => year - analysis.calendarDay.solar_year;
const topicYears = (from, count = 10) => Array.from({ length: count }, (_, index) => ({ year: from + index, ...yearGanji(from + index) }));
const listYears = (years) => (years.length ? years.map(({ year }) => `${year}년`).join(", ") : "앞으로 10년 안에는 없음");

function readTopicYears(analysis) {
  const { dayMaster, pillars, classic } = analysis;
  return topicYears(new Date().getFullYear()).map((item) => ({ ...item, ...readPeriod(item, dayMaster, pillars, classic.gods) }));
}

// 일지가 속한 삼합으로 다른 자리를 본다. 『명리탐원』이 정리한 『연해자평』의 방법이다.
function readStars({ dayMaster, pillars }) {
  const [, flower, horse, canopy] = triads.find(([group]) => group.includes(pillars.day.branch));
  const nobles = nobleBranches[dayMaster.stem];
  const literary = literaryBranches[dayMaster.stem];
  const seatsOf = (test, seats = Object.keys(topicSeats)) => seats.filter((seat) => pillars[seat] && test(pillars[seat].branch)).map((seat) => topicSeats[seat]);
  const others = ["year", "month", "hour"];
  return {
    flower: { branch: flower, seats: seatsOf((branch) => branch === flower, others) },
    horse: { branch: horse, seats: seatsOf((branch) => branch === horse, others) },
    canopy: { branch: canopy, seats: seatsOf((branch) => branch === canopy, others) },
    noble: { branch: [...nobles].join(", "), seats: seatsOf((branch) => nobles.includes(branch)) },
    literary: { branch: literary, seats: seatsOf((branch) => branch === literary) },
  };
}

// 돈의 모양: 정재는 쌓는 돈, 편재는 굴리는 돈. 땅과 문서가 반가운지는 토와 인성의 판정으로 본다. 넷으로 나누는 방법은 우리 앱이 정한 것이다.
function readWealth(analysis) {
  const steady = countTenGod(analysis, "정재"), moving = countTenGod(analysis, "편재"), talent = countGroup(analysis, "식상");
  const seal = elementOfGroup(analysis.dayMaster.element, "인성");
  const verdictOf = (element) => judgeElement(analysis.classic.gods, element);
  const land = Math.sign(verdictOf("토").value + verdictOf(seal).value);
  const shape = !steady && !moving ? (talent ? "재주로 버는 돈" : "겉에 드러난 돈이 없음") : steady > moving ? "쌓는 돈" : moving > steady ? "굴리는 돈" : "쌓는 돈과 굴리는 돈이 반씩";
  const lean = land > 0
    ? moving > steady ? "큰 땅이나 상가처럼 굴리는 부동산" : "집과 땅처럼 오래 쥐는 부동산"
    : moving > steady ? "주식처럼 사고파는 돈" : steady ? "예금과 연금처럼 꾸준히 쌓는 돈" : talent ? "내 기술과 가게처럼 재주에 들이는 돈" : "빚 없이 지키는 저축";
  return { shape, lean, why: `정재 ${steady}개, 편재 ${moving}개, 식상 ${talent}개. 땅을 뜻하는 토는 ${verdictOf("토").verdict}, 문서를 뜻하는 인성(${seal})은 ${verdictOf(seal).verdict}` };
}

function readChildren({ dayMaster, pillars, input }) {
  if (!pillars.hour) return null;
  const element = elementOfGroup(dayMaster.element, input.gender === "여성" ? "식상" : "관성");
  const stage = growthStages[(topicBranches.indexOf(pillars.hour.branch) - topicBranches.indexOf(growthStart[element]) + 12) % 12];
  const isDayYang = dayMaster.yinyang === "양", isHourYang = stemInfo(pillars.hour.stem).yinyang === "양";
  const order = isDayYang ? (isHourYang ? "아들이 많음" : "먼저 아들, 나중 딸") : isHourYang ? "먼저 딸, 나중 아들" : "딸이 많음";
  return { element, stage, count: childCounts[stage], order };
}

// 배우자를 뜻하는 십성이 들어오는 해와 배우자 자리(일지)가 육합하는 해. 신호가 많은 해부터 고른다.
function readMeetingYears(analysis, years = readTopicYears(analysis)) {
  const star = analysis.input.gender === "여성" ? "관성" : "재성";
  return years.map(({ year, letters, unions, clashes }) => {
    const signs = [...letters.filter(({ group }) => group === star).map(({ place }) => `${place}에 ${star}`), unions.includes("일지") && "배우자 자리와 육합"].filter(Boolean);
    return { year, signs, moves: clashes.includes("일지") };
  });
}
const bestYears = (items, limit) => {
  const most = [...items].filter(({ signs }) => signs.length).sort((a, b) => b.signs.length - a.signs.length || a.year - b.year);
  return most.slice(0, limit).sort((a, b) => a.year - b.year);
};
const meetingText = ({ year, signs, moves }) => `${year}년(${signs.join(", ")}${moves ? ", 배우자 자리와 충이라 함께 움직임" : ""})`;

function readBody({ classic }) {
  const most = Math.max(...classic.elements.map(({ count }) => count));
  const many = classic.elements.filter(({ count }) => count === most).map(({ element }) => element);
  const none = classic.elements.filter(({ count }) => !count).map(({ element }) => element);
  // 겉에 둘 이상 있는 부담스러운 오행 가운데 가장 많은 것
  const heavy = classic.elements.filter(({ element, count }) => count >= 2 && judgeElement(classic.gods, element).verdict === "부담").sort((a, b) => b.count - a.count)[0];
  return { many, none, most, hazard: heavy ? heavy.element : "" };
}

// { id, title, value, basis }. 어른에게만 맞는 주제는 만 19세부터 넣는다.
function readTopics(analysis) {
  const thisYear = new Date().getFullYear();
  const age = topicAge(analysis, thisYear);
  const isAdult = age >= 19;
  const years = readTopicYears(analysis);
  const yearsWith = (test) => listYears(years.filter(test));
  const has = (group, verdict) => ({ letters }) => letters.some((letter) => letter.group === group && (!verdict || letter.verdict === verdict));
  const stars = readStars(analysis);
  const seatText = ({ branch, seats }) => `${seats.length ? `${seats.join(", ")}에 있음` : "사주에 없음"}(이 사람에게는 ${branch})`;
  const wealth = readWealth(analysis), body = readBody(analysis), children = readChildren(analysis);
  const organs = (list) => list.map((element) => `${element}(${elementOrgans[element]})`).join(", ");
  const lateCycles = analysis.daewoon.cycles.filter(({ yearStart }) => yearStart !== undefined && topicAge(analysis, yearStart) + 9 >= 60 && topicAge(analysis, yearStart) <= 79);
  const hour = analysis.pillars.hour;
  const hourText = hour ? `시주 ${hour.stem}${hour.branch}, 천간 ${getTenGod(analysis.dayMaster, stemInfo(hour.stem))}, 지지 ${mainTenGod(analysis, "hour")}` : "태어난 시를 몰라 시주는 볼 수 없음";
  return [
    isAdult && { id: "wealth", title: "재산 늘리기", value: `${wealth.shape}. 어울리는 쪽은 ${wealth.lean}. ${wealth.why}. 돈이 반갑게 드는 해: ${yearsWith(has("재성", "반가움"))}. 사람 때문에 나가기 쉬운 해: ${yearsWith(({ letters }) => letters[0].tenGod === "겁재")}`, basis: "십성" },
    { id: "months", title: "달마다의 흐름", value: `절기가 드는 매달 4~8일쯤부터 한 달씩. ${readMonths(analysis).map(({ year, month, label, groups, moves }) => `${year}년 ${month}월 ${label}(${groups.join("·")}${moves.length ? `, ${moves.join("·")}와 충` : ""})`).join(", ")}`, basis: "월주, 대운과 세운에 쓰는 판정" },
    { id: "document", title: isAdult ? "문서와 계약" : "공부와 자격", value: `문서가 반갑게 드는 해: ${yearsWith(has("인성", "반가움"))}. 문서를 한 번 더 살필 해: ${yearsWith(has("인성", "부담"))}. 문창귀인은 ${seatText(stars.literary)}`, basis: "십성, 『명리탐원』 문창" },
    { id: "move", title: "이동과 여행", value: `역마는 ${seatText(stars.horse)}. 역마가 드는 해: ${yearsWith(({ branch }) => branch === stars.horse.branch)}. 일하는 자리나 사는 자리가 움직이는 해: ${yearsWith(({ clashes }) => clashes.includes("월지") || clashes.includes("일지"))}`, basis: "『연해자평』 역마, 충" },
    { id: "charm", title: isAdult ? "인기와 매력" : "친구와 재주", value: `도화는 ${seatText(stars.flower)}. 도화가 드는 해: ${yearsWith(({ branch }) => branch === stars.flower.branch)}. 화개는 ${seatText(stars.canopy)}`, basis: "『삼명통회』 함지, 『연해자평』 화개" },
    { id: "noble", title: "귀인", value: `천을귀인은 ${seatText(stars.noble)}. 귀인이 드는 해: ${yearsWith(({ branch }) => nobleBranches[analysis.dayMaster.stem].includes(branch))}`, basis: "『삼명통회』 천을귀인" },
    isAdult && { id: "meeting", title: "인연이 드는 해", value: bestYears(readMeetingYears(analysis, years), 3).map(meetingText).join(", ") || "앞으로 10년 안에는 뚜렷한 해가 없음", basis: "십성, 일지 육합" },
    isAdult && { id: "children", title: "자녀 노래", value: children ? `자녀를 뜻하는 ${children.element}의 기운이 태어난 시에서 ${children.stage}. 옛 노래의 수는 ${children.count}. 순서는 ${children.order}` : "태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식" },
    { id: "body", title: "건강", value: `가장 많은 오행: ${organs(body.many)}. 겉에 없는 오행: ${organs(body.none) || "없음"}`, basis: "오행의 장부 짝" },
    { id: "hazard", title: "조심할 곳", value: body.hazard ? `${body.hazard}(${elementHazards[body.hazard]}). 겉에 둘 이상 있고 부담스러운 기운` : "따로 짚을 곳 없음", basis: "오행의 물상" },
    { id: "late", title: "말년", value: `${hourText}. 예순 무렵부터의 대운: ${lateCycles.map((cycle) => `만 ${topicAge(analysis, cycle.yearStart)}~${topicAge(analysis, cycle.yearStart) + 9}세 ${cycle.pillar} ${readFlow(parsePillar(cycle.pillar), analysis.dayMaster, analysis.pillars, analysis.classic.gods).label}`).join(", ") || "계산한 값이 없음"}`, basis: "시주, 대운" },
    { id: "token", title: "행운의 색과 방향, 숫자", value: analysis.needs.targets.map((element) => `${element}(${elementTokens[element]})`).join(", "), basis: "용신, 오행의 색과 방위, 하도의 수" },
  ].filter(Boolean);
}

// 두 사람. 인연의 해는 두 사람 모두에게 신호가 있는 해만 고른다.
function readPairTopics(mine, theirs, relation) {
  const thisYear = new Date().getFullYear();
  const people = [mine, theirs];
  if (!["연인", "부부", "썸"].includes(relation) || people.some((analysis) => topicAge(analysis, thisYear) < 19)) return [];
  const [a, b] = people.map((analysis) => readMeetingYears(analysis));
  const shared = a.map((item, index) => ({ year: item.year, mine: item, theirs: b[index] })).filter((item) => item.mine.signs.length && item.theirs.signs.length)
    .sort((x, y) => y.mine.signs.length + y.theirs.signs.length - x.mine.signs.length - x.theirs.signs.length || x.year - y.year).slice(0, 3).sort((x, y) => x.year - y.year);
  const alone = (items) => bestYears(items, 2).map(meetingText).join(", ") || "뚜렷한 해 없음";
  const children = mine.input.gender === theirs.input.gender ? [] : people.map(readChildren);
  const known = children.filter(Boolean);
  const counts = known.map(({ count }) => count).sort((x, y) => x - y);
  const wealth = people.map(readWealth);
  return [
    { id: "wedding", title: relation === "부부" ? "두 사람이 가까워지는 해" : relation === "썸" ? "인연이 깊어지는 해" : "결혼 시기", value: shared.length ? `두 사람 모두 인연의 신호가 있는 해: ${shared.map((item) => `${item.year}년(나 ${item.mine.signs.join(", ")} / 상대 ${item.theirs.signs.join(", ")})`).join(", ")}` : `앞으로 10년 안에 신호가 겹치는 해는 없음. 나: ${alone(a)}. 상대: ${alone(b)}`, basis: "십성, 일지 육합" },
    relation !== "썸" && children.length && { id: "children", title: "자녀 노래", value: known.length ? `${children.map((item, index) => `${index ? "상대" : "나"}: ${item ? `옛 노래의 수 ${item.count}(${item.stage}), ${item.order}` : "태어난 시를 모름"}`).join(" / ")}. 두 사람을 합쳐 보면 ${counts[0] === counts.at(-1) ? counts[0] : `${counts[0]}에서 ${counts.at(-1)}`}` : "두 사람 모두 태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식" },
    { id: "wealth", title: "함께 모으는 재산", value: `나: ${wealth[0].shape}, ${wealth[0].lean} / 상대: ${wealth[1].shape}, ${wealth[1].lean}`, basis: "십성" },
  ].filter(Boolean);
}

const topicsPrompt = (topics) => (topics.length ? `\n\n[더 보는 주제] 앞으로 10년의 해는 올해부터 센다\n${topics.map(({ title, value, basis }) => `- ${title}: ${value}. (근거: ${basis})`).join("\n")}` : "");
