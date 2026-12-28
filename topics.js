// 사람들이 재미로 찾아 읽는 주제를 사주 데이터에서 뽑는다. 주제 목록과 근거는 docs/topics.md.
// 여기서는 값과 까닭만 만든다. 어떻게 말할지는 docs/sayings-harness.md의 "더 보는 주제"에 있다.

const topicStems = "갑을병정무기경신임계";
const topicBranches = "자축인묘진사오미신유술해";
const triads = [["신자진", "유", "인", "진"], ["해묘미", "자", "사", "미"], ["인오술", "묘", "신", "술"], ["사유축", "오", "해", "축"]];
const topicSeats = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };
const literaryBranches = { 갑: "사", 을: "오", 병: "신", 정: "유", 무: "신", 기: "유", 경: "해", 신: "자", 임: "인", 계: "묘" };
// 식신의 녹이 있는 지지. 『신봉통고』: "丙祿在巳，甲人食丙，又見巳字…是謂天廚食神"
const kitchenBranches = { 갑: "사", 을: "오", 병: "사", 정: "오", 무: "신", 기: "유", 경: "해", 신: "자", 임: "인", 계: "묘" };
const elementOrgans = { 목: "간·쓸개·눈", 화: "심장·소장·혀", 토: "비장·위·입", 금: "폐·대장·코", 수: "신장·방광·귀" };
// 일간이 맡은 몸의 자리. 『삼명통회』 권7: "甲頭乙頂丙肩求，丁心戊肋己屬腹，庚是臍輪辛屬股，壬脛癸足一身由". 을은 『연해자평』에는 목(項)이다.
const stemBodies = { 갑: "머리", 을: "머리와 목", 병: "어깨", 정: "가슴", 무: "옆구리", 기: "배", 경: "배꼽 주변", 신: "허벅지", 임: "정강이", 계: "발" };
// 그 오행이 모자랄 때 살필 것. 같은 책의 "木受虧", "火受虧" 대목에서 가벼운 것만 옮겼다.
const elementSigns = { 목: "어지러움과 눈의 피로", 화: "입안이 헐거나 피부에 탈이 나는 것", 토: "소화가 안 되거나 몸이 붓는 것", 금: "코와 목, 기침", 수: "아랫배가 불편한 것과 소변" };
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

// 지금 절기의 달부터 내년 12월(대설)까지. terms는 loadJieTerms()의 절기 시각이고, 달마다 절기가 드는 날(from)부터 한 달로 본다.
function readMonths({ dayMaster, pillars, classic }, terms) {
  const now = new Date();
  const minutes = now.getTime() / 60000, lastYear = now.getFullYear() + 1;
  const first = terms.findLastIndex((term) => term.minutes <= minutes);
  return terms.slice(first).filter(({ year }) => year <= lastYear).map((term, index) => {
    const { year } = term, month = term.order + 1;
    const pillar = monthGanji(year, month);
    return {
      year, month, from: formatDate(new Date(term.minutes * 60000)), pillar: `${pillar.stem}${pillar.branch}`,
      meets: readPeriod(pillar, dayMaster, pillars, classic.gods), flow: readFlow(pillar, dayMaster, pillars, classic.gods), isNow: index === 0,
    };
  });
}

// 판정이 같은 달이 이어지면 한 기간으로 묶는다. 몇 달만 골라 말하다가 나머지가 괜찮은 것처럼 들리지 않게 하려는 것이다.
function monthRuns(months) {
  const dateText = (date, year) => `${date.getFullYear() === year ? "" : `${date.getFullYear()}년 `}${date.getMonth() + 1}월 ${date.getDate()}일`;
  const starts = months.filter(({ flow }, index) => !index || flow.label !== months[index - 1].flow.label);
  return starts.map(({ from, flow }, index) => {
    const start = new Date(`${from}T00:00:00`), next = starts[index + 1];
    const end = next && new Date(new Date(`${next.from}T00:00:00`).getTime() - 86400000);
    return `${dateText(start)}부터 ${end ? `${dateText(end, start.getFullYear())}까지` : "그해 끝까지"} ${flow.label}`;
  }).join(", ");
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

// 하늘의 부엌인 천주. 『삼명통회』 권6은 충을 가장 꺼린다("最嫌沖去暗消除"). 토가 재주(식상)나 돈(재성)이면 여러 재료를 섞는 음식으로 넓힌다.
function readKitchen({ dayMaster, pillars, classic }) {
  const branches = Object.values(pillars).filter(Boolean).map(({ branch }) => branch);
  const branch = kitchenBranches[dayMaster.stem];
  if (!branches.includes(branch) || branches.includes(branchClashes[branch])) return null;
  const seats = Object.keys(topicSeats).filter((seat) => pillars[seat]?.branch === branch).map((seat) => topicSeats[seat]);
  const earthRole = classic.elements.find(({ element }) => element === "토").count > 0 && { 식상: "재주", 재성: "돈" }[["식상", "재성"].find((group) => elementOfGroup(dayMaster.element, group) === "토")];
  return { branch, seats, earthRole: earthRole || "" };
}

// 돈의 모양: 정재는 쌓는 돈, 편재는 굴리는 돈. 땅과 문서가 반가운지는 토와 인성의 판정으로 본다. 갈래로 나누는 방법은 앱이 정한 것이다.
function readWealth(analysis) {
  const steady = countTenGod(analysis, "정재"), moving = countTenGod(analysis, "편재"), talent = countGroup(analysis, "식상");
  const seal = elementOfGroup(analysis.dayMaster.element, "인성");
  const verdictOf = (element) => judgeElement(analysis.classic.gods, element);
  // 재성이 토인 사람은 돈이 곧 땅이다. 재다신약이면 굴리거나 사고파는 쪽 대신 묶어 두는 쪽을 권한다.
  const isLandMoney = elementOfGroup(analysis.dayMaster.element, "재성") === "토" && steady + moving > 0;
  const isHeavy = isWealthHeavy(analysis), rolls = moving > steady && !isHeavy;
  const land = isLandMoney || verdictOf("토").value + verdictOf(seal).value > 0;
  const shape = !steady && !moving ? (talent ? "재주로 버는 돈" : "겉에 드러난 돈이 없음") : steady > moving ? "쌓는 돈" : moving > steady ? "굴리는 돈" : "쌓는 돈과 굴리는 돈이 반씩";
  const lean = land
    ? rolls ? "큰 땅이나 상가처럼 굴리는 부동산" : "집과 땅처럼 오래 쥐는 부동산"
    : rolls ? "주식처럼 사고파는 돈" : steady || moving ? "예금과 연금처럼 꾸준히 쌓는 돈" : talent ? "내 기술과 가게처럼 재주에 들이는 돈" : "빚 없이 지키는 저축";
  return { shape, lean, why: `정재 ${steady}개, 편재 ${moving}개, 식상 ${talent}개. ${isLandMoney ? "돈을 뜻하는 재성이 곧 땅을 뜻하는 토입니다. " : ""}${isHeavy ? "돈을 쥘 힘이 약해 묶어 두는 쪽이 낫습니다. " : ""}땅을 뜻하는 토는 ${verdictOf("토").verdict}, 문서를 뜻하는 인성(${seal})은 ${verdictOf(seal).verdict}` };
}

// 재다신약인 사람의 돈과 힘. 돈은 재성이 드는 해, 힘은 비겁과 인성이 드는 해로 보고, 지지가 비겁이면 뿌리가 생겨 쥘 힘이 있는 해로 본다.
// 『삼명통회』 권6: "財多身弱，要印扶身", "敗財者比肩之曜…財多身弱，遇之為奇". 뿌리로 때를 가르는 방법은 앱이 정한 것이다.
function readGrip(analysis) {
  if (!isWealthHeavy(analysis)) return null;
  const { dayMaster, pillars, classic, daewoon } = analysis;
  const thisYear = new Date().getFullYear();
  const read = (pillar) => {
    const { letters } = readPeriod(pillar, dayMaster, pillars, classic.gods);
    return { hasMoney: letters.some(({ group }) => group === "재성"), hasRoot: letters[1].group === "비겁", hasHelp: letters.some(({ group }) => ["비겁", "인성"].includes(group)) };
  };
  // 지지는 열두 해에 한 바퀴를 돌아, 열두 해를 보면 뿌리가 생기는 해가 반드시 있다.
  const years = topicYears(thisYear, 12).map((item) => ({ ...item, ...read(item) }));
  const cycles = daewoon.cycles.filter(({ yearStart }) => yearStart !== undefined && yearStart + 9 >= thisYear && topicAge(analysis, yearStart) < 80)
    .map((cycle) => ({ from: topicAge(analysis, cycle.yearStart), pillar: cycle.pillar, isNow: cycle.yearStart <= thisYear, ...read(parsePillar(cycle.pillar)) }));
  return {
    money: years.filter(({ hasMoney }) => hasMoney), roots: years.filter(({ hasRoot }) => hasRoot),
    helps: years.filter(({ hasRoot, hasHelp }) => hasHelp && !hasRoot), cycles: cycles.filter(({ hasRoot }) => hasRoot),
  };
}

const gripCycles = ({ cycles }) => cycles.map(({ from, pillar, isNow }) => `만 ${from}~${from + 9}세 ${pillar}${isNow ? "(지금)" : ""}`).join(", ") || "여든 전에는 없음";

// 타고난 돈방석(일지의 중심 글자가 재성)과 손재주(식상이 강함).
function readGifts(analysis) {
  return { seat: readingTenGodGroups[mainTenGod(analysis, "day")] === "재성", hands: groupPresence(analysis, "식상") === "강함" };
}

// 밖으로 다녀야 할 사람인지. 역마가 있거나, 넘치는 인성(생각과 쉼)이 부담이고 식상이나 재성(활동)이 반가우면 밖이다. 이미 많은 식상이 부담이고 인성이 반가우면 안이다.
// 어느 쪽도 아니면 말하지 않는다. 인성과 식상으로 가르는 방법은 앱이 정한 것이다.
function readOuting(analysis) {
  const verdictOf = (group) => judgeElement(analysis.classic.gods, elementOfGroup(analysis.dayMaster.element, group)).verdict;
  const [seal, talent, wealth] = ["인성", "식상", "재성"].map(verdictOf);
  if (readStars(analysis).horse.seats.length) return { side: "밖", why: "돌아다니는 기운인 역마를 타고났습니다" };
  if (groupPresence(analysis, "인성") === "강함" && seal === "부담" && [talent, wealth].includes("반가움")) return { side: "밖", why: "생각과 쉼을 뜻하는 인성은 이미 넘치고, 활동을 뜻하는 식상이나 재성이 반가운 기운입니다" };
  if (groupPresence(analysis, "식상") === "강함" && seal === "반가움" && talent === "부담") return { side: "안", why: "쉼과 배움을 뜻하는 인성이 반갑고, 힘을 밖으로 쓰는 식상은 이미 많아 부담스러운 기운입니다" };
  return { side: "", why: "" };
}

// 오행별 취미. 줄은 오행, 칸은 비겁, 식상, 재성, 관성, 인성의 차례다. 『오행대의』에서 출발해 우리가 넓힌 표로, 근거는 docs/our-harness.md에 있다.
const elementHobbies = {
  목: ["등산 모임", "북 치기와 하모니카", "목공과 화분 가꾸기", "클라이밍", "숲길 산책과 책 읽기"],
  화: ["댄스", "기타 연주와 사진", "요리와 베이킹", "달리기 대회", "영화와 공연 보기"],
  토: ["축구와 족구", "노래와 도자기", "텃밭 가꾸기", "둘레길 완주", "캠핑과 흙길 걷기"],
  금: ["헬스", "핸드벨과 금속 공예", "자전거 정비", "검도와 양궁", "음반 듣기"],
  수: ["수영 모임", "플루트와 수채화", "낚시", "수영 기록 재기", "온천과 차 마시기"],
};
// 반가운 용신의 오행과 그 오행이 뜻하는 십성이 모두 맞는 칸을 고른다.
function readHobby({ dayMaster, needs, classic: { gods } }) {
  const elements = welcomeTargets(needs, gods);
  const groups = elements.map((element) => readingGroupOrder.find((group) => elementOfGroup(dayMaster.element, group) === element));
  const names = elements.flatMap((element) => groups.map((group) => ({ element, group, name: elementHobbies[element][readingGroupOrder.indexOf(group)] })));
  return { elements, groups, names };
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

function readBody({ dayMaster, classic }) {
  const most = Math.max(...classic.elements.map(({ count }) => count));
  const many = classic.elements.filter(({ count }) => count === most).map(({ element }) => element);
  const none = classic.elements.filter(({ count }) => !count).map(({ element }) => element);
  // 겉에 둘 이상 있는 부담스러운 오행 가운데 가장 많은 것
  const heavy = classic.elements.filter(({ element, count }) => count >= 2 && judgeElement(classic.gods, element).verdict === "부담").sort((a, b) => b.count - a.count)[0];
  // 같은 책은 "先論日干"이라 해 일간을 먼저 본다. 일간의 힘이 약하면 일간이 맡은 자리부터 짚는다.
  const self = classic.strength.label === "약한 편" ? { part: stemBodies[dayMaster.stem], signs: elementSigns[dayMaster.element] } : null;
  return { many, none, most, self, hazard: heavy ? heavy.element : "" };
}

// 화면의 첫 문장에 쓰는 해. 많으면 이른 셋만 적는다.
const leadYears = (years) => `${years.slice(0, 3).map(({ year }) => `${year}년`).join(", ")}${years.length > 3 ? " 등" : ""}`;
const seatLine = (name, { branch, seats }) => (seats.length ? `${name}: ${seats.join(", ")}에 있습니다.` : `${name}: 사주에는 없습니다. 이 사람에게는 ${branch}입니다.`);
const yearLine = (name, years) => `${name}: ${listYears(years)}`;
function childrenLead({ count, stage, order }) {
  if (!count) return "옛 노래로는 늦게 얻거나 하나를 귀하게 여기는 자리입니다.";
  if (count === 1) return `옛 노래로 세면 자녀는 1명${stage === "태" ? ", 첫아이는 딸" : ""}입니다.`;
  return `옛 노래로 세면 자녀는 ${count}명, ${{ "아들이 많음": "아들이 많은 편", "딸이 많음": "딸이 많은 편", "먼저 아들, 나중 딸": "먼저 아들, 나중에 딸", "먼저 딸, 나중 아들": "먼저 딸, 나중에 아들" }[order]}입니다.`;
}

// 민간 풍속의 삼재. 태어난 해의 띠만 보고, 대운과 세운의 판정에는 넣지 않는다. 지금 들어 있거나 다음에 드는 세 해를 준다.
const samjaeStart = { 사: "해", 유: "해", 축: "해", 신: "인", 자: "인", 진: "인", 해: "사", 묘: "사", 미: "사", 인: "신", 오: "신", 술: "신" };
const samjaeNames = ["들삼재", "누울삼재", "날삼재"];
// 그해 전체의 판정과 겹쳐 얼마나 조심할지 말한다. 판정은 바꾸지 않는다.
const samjaeAdvice = {
  좋음: "삼재지만 그해 운이 좋으니 크게 걱정하지 마세요.",
  보통: "그해 운이 보통이니 무리한 일을 벌이지 마세요.",
  나쁨: "그해 운도 나빠 겹치니 특히 조심하세요.",
};
function readSamjae({ pillars, dayMaster, classic }) {
  const thisYear = new Date().getFullYear();
  const first = topicYears(thisYear - 2, 12).find(({ branch }) => branch === samjaeStart[pillars.year.branch]).year;
  const years = samjaeNames.map((name, index) => {
    const year = first + index, { label } = readFlow(yearGanji(year), dayMaster, pillars, classic.gods);
    return { year, name, label, advice: samjaeAdvice[label] };
  });
  return { isNow: first <= thisYear, years };
}

// 앞으로 10년 가운데 주제마다 짚을 해. 주제 글과 해마다의 표시가 함께 쓴다.
function readYearLuck(analysis) {
  const years = readTopicYears(analysis), stars = readStars(analysis);
  const has = (group, verdict) => ({ letters }) => letters.some((letter) => letter.group === group && letter.verdict === verdict);
  const drawn = (branches) => years.filter(({ branch }) => branches.includes(branch));
  const horses = drawn(stars.horse.branch), moves = years.filter(({ clashes }) => clashes.includes("월지") || clashes.includes("일지"));
  return {
    gain: years.filter(has("재성", "반가움")), leak: peersCostMoney(analysis) ? years.filter(({ letters }) => letters[0].tenGod === "겁재") : [],
    papers: years.filter(has("인성", "반가움")), checks: years.filter(has("인성", "부담")),
    horses, moves, travels: years.filter((item) => horses.includes(item) || moves.includes(item)), flowers: drawn(stars.flower.branch), nobles: drawn(nobleBranches[analysis.dayMaster.stem]),
    meetings: bestYears(readMeetingYears(analysis, years), 3),
  };
}

// 세운의 한 해에 붙이는 표시 { id, label, tone, text }. 삼재가 맨 앞이다. tone은 good(좋음), care(조심), change(좋고 나쁨이 아닌 변화)이고 그해 전체의 판정(flow)은 바꾸지 않는다.
function readYearMarks(analysis) {
  const luck = readYearLuck(analysis), samjae = readSamjae(analysis);
  const isAdult = topicAge(analysis, new Date().getFullYear()) >= 19;
  const paper = isAdult ? "문서운" : "공부운";
  const grip = isAdult && readGrip(analysis);
  const rules = [
    ...samjae.years.map((item) => [[item], "samjae", item.name, item.label === "좋음" ? "change" : "care", `민속에서 말하는 ${item.name}입니다. ${item.advice}`]),
    isAdult && !grip && [luck.gain, "wealth", "돈 운", "good", "돈 운이 좋은 해입니다."],
    grip && [grip.money.filter(({ hasRoot }) => hasRoot), "wealth", "돈 운", "good", "돈이 들어오고 그 돈을 쥘 힘도 있는 해입니다."],
    grip && [grip.money.filter(({ hasRoot }) => !hasRoot), "wealth", "돈 들어옴", "change", "돈은 들어오지만 혼자 다 쥐기에는 힘이 부치는 해입니다. 쓸 곳을 먼저 정해 두세요."],
    grip && [grip.roots.filter(({ hasMoney }) => !hasMoney), "grip", "쥘 힘", "good", "들어온 돈을 쥘 힘이 생기는 해입니다."],
    isAdult && [luck.leak, "loss", "손재수", "care", "사람 때문에 돈이 나가기 쉬우니 빌려주거나 보증 서는 일을 조심하세요."],
    [luck.papers, "document", paper, "good", `${paper}이 좋은 해입니다.`],
    [luck.checks, "document", paper, "care", isAdult ? "문서운이 안 좋으니 계약을 조심하세요." : "공부운이 안 좋으니 양을 줄이고 기본을 챙기세요."],
    [luck.nobles, "noble", "귀인", "good", "돕는 사람이 들어오는 해입니다."],
    [luck.flowers, "charm", isAdult ? "인기" : "친구", isAdult ? "change" : "good", isAdult ? "사람을 끄는 도화가 드는 해입니다. 인기는 오르지만 술과 이성, 놀러 쓰는 돈은 조심하세요." : "친구가 많아지는 해입니다."],
    isAdult && [luck.meetings, "meeting", "인연", "change", "인연이 들어오는 해입니다. 짝이 있으면 배우자와 함께할 일이 많아집니다."],
    [luck.travels, "move", "이동수", "change", isAdult ? "이동수가 있는 해입니다. 일하는 자리나 사는 자리가 움직입니다." : "이동수가 있는 해입니다. 학교나 사는 곳이 움직입니다."],
  ].filter(Boolean);
  return (year) => rules.filter(([years]) => years.some((item) => item.year === year)).map(([, id, label, tone, text]) => ({ id, label, tone, text }));
}

// 옛 책에서 그대로 나오는 것(전통), 근거에서 출발해 우리가 살을 붙인 것(우리 방식), 민간 풍속(민속)을 가른다. 문장에는 섞지 않고 method로만 준다.
const topicMethods = { wealth: "우리 방식", grip: "우리 방식", hobby: "우리 방식", hazard: "우리 방식", charm: "우리 방식", meeting: "우리 방식", wedding: "우리 방식", samjae: "민속" };
// 풀이 끝의 표시에 쓰는 말. 풀이마다 달라지지 않게 자료에 적어 준다.
const methodParts = { food: "음식 장사로 넓힌 천주", business: "간판을 달고 하는 사업", wealth: "재산의 갈래", grip: "쥘 힘이 생기는 때", hobby: "오행별 취미", hazard: "조심할 곳", charm: "인기로 넓힌 도화", meeting: "해를 고르는 법", wedding: "해를 고르는 법", move: "안과 밖 가르기" };
const withMethod = (topic) => ({ method: topicMethods[topic.id] || "전통", ...topic });

// { id, title, method, lead, lines, value, basis }. lead와 lines는 화면에, value는 AI 자료에 쓴다. 짚을 것이 없으면 lead가 비어 있다.
// 어른에게만 맞는 주제는 만 19세부터 넣는다.
function readTopics(analysis, terms) {
  const thisYear = new Date().getFullYear();
  const isAdult = topicAge(analysis, thisYear) >= 19;
  const { gain, leak, papers, checks, horses, flowers, nobles, moves, travels, meetings } = readYearLuck(analysis);
  const stars = readStars(analysis);
  const seatText = ({ branch, seats }) => `${seats.length ? `${seats.join(", ")}에 있음` : "사주에 없음"}(이 사람에게는 ${branch})`;
  const wealth = readWealth(analysis), body = readBody(analysis), children = readChildren(analysis);
  const organs = (list) => list.map((element) => `${element}(${elementOrgans[element]})`).join(", ");
  const organNames = (list) => list.map((element) => elementOrgans[element]).join(", ");
  const hour = analysis.pillars.hour;
  const hourGods = hour && [getTenGod(analysis.dayMaster, stemInfo(hour.stem)), mainTenGod(analysis, "hour")];
  const lateCycles = analysis.daewoon.cycles
    .filter(({ yearStart }) => yearStart !== undefined && topicAge(analysis, yearStart) + 9 >= 60 && topicAge(analysis, yearStart) <= 79)
    .map(({ yearStart, pillar }) => ({ from: topicAge(analysis, yearStart), pillar, flow: readFlow(parsePillar(pillar), analysis.dayMaster, analysis.pillars, analysis.classic.gods) }));
  const months = readMonths(analysis, terms);
  const grip = isAdult && readGrip(analysis), gifts = readGifts(analysis), outing = readOuting(analysis), hobby = readHobby(analysis);
  const giftLines = [
    isAdult && gifts.seat && "태어난 날의 지지, 곧 내가 깔고 앉은 자리가 돈을 뜻하는 재성입니다.",
    gifts.hands && `재주와 표현을 뜻하는 식상이 ${countGroup(analysis, "식상")}개로 강합니다.`,
  ].filter(Boolean);
  const outingLead = { 밖: "집 안에만 있기보다 밖으로 다녀야 풀리는 사주입니다.", 안: "한자리에서 힘을 모을 때 풀리는 사주입니다.", "": "" }[outing.side];
  const kitchen = readKitchen(analysis);
  const luckyElements = welcomeTargets(analysis.needs, analysis.classic.gods);
  const samjae = readSamjae(analysis);
  const samjaeText = samjae.years.map(({ year, name, label }) => `${year}년 ${name}(그해 운은 ${label})`).join(", ");
  const samjaeNear = samjae.years.find(({ year }) => year === (samjae.isNow ? thisYear : thisYear + 1));
  const paperName = isAdult ? "문서운" : "공부운", checkName = isAdult ? "안 좋아 주의할 해" : "안 좋아 양을 줄일 해";
  // 좋다, 안 좋다를 먼저 말하고 까닭을 붙인다. 문서(인성)의 오행은 사람마다 하나라 까닭도 하나다.
  const sealElement = elementOfGroup(analysis.dayMaster.element, "인성");
  const sealWhys = judgeElement(analysis.classic.gods, sealElement).whys;
  const sealWhy = (good) => sealWhys.filter((item) => item.good === good).map(({ why }) => why).join(". ");
  const paperWhy = [
    papers.length && `좋은 까닭: ${isAdult ? "문서" : "공부"}를 뜻하는 ${elementNature[sealElement]} 기운이 ${sealWhy(true)}.`,
    checks.length && `${isAdult ? "주의할" : "무거운"} 까닭: ${isAdult ? "문서 일은 생기지만" : "배울 것은 많아지지만"}, 그 ${elementNature[sealElement]} 기운이 ${sealWhy(false)}.`,
  ].filter(Boolean);
  return [
    isAdult && {
      id: "wealth", title: "재산 늘리기", lead: `${withParticle(wealth.lean, "이", "가")} 어울립니다.`,
      lines: [`돈의 모양: ${wealth.shape}`, `${wealth.why}입니다.`, ...(grip ? [] : [yearLine("돈 운이 좋은 해", gain), yearLine("사람 때문에 돈이 나가기 쉬워 주의할 해", leak)])],
      value: `${wealth.shape}. 어울리는 쪽은 ${wealth.lean}.${wealth.lean.includes("사고파는") ? "" : " 주식처럼 자주 사고파는 쪽은 맞는 쪽으로 꼽히지 않음."} ${wealth.why}. ${grip ? "해마다의 돈은 '돈과 쥘 힘'을 따름" : `돈 운이 좋은 해: ${listYears(gain)}. 사람 때문에 돈이 나가기 쉬워 주의할 해: ${listYears(leak)}`}`, basis: "십성",
    },
    grip && {
      id: "grip", title: "돈과 쥘 힘", lead: `돈은 타고났지만 혼자 다 쥐기에는 힘이 부칩니다. ${leadYears(grip.roots)}에 쥘 힘이 생깁니다.`,
      lines: [yearLine("돈이 들어오는 해", grip.money), yearLine("힘을 보태 주는 해", grip.helps), yearLine("쥘 힘이 생기는 해", grip.roots), `쥘 힘이 길게 받쳐 주는 대운: ${gripCycles(grip)}`, "돈 글자는 많은데 나를 받치는 힘이 약한 사주(재다신약)라 둘을 나눠 봅니다."],
      value: `재다신약. 올해부터 12년을 셈. 돈이 들어오는 해: ${listYears(grip.money)}. 힘을 보태 주는 해: ${listYears(grip.helps)}. 쥘 힘이 생기는 해: ${listYears(grip.roots)}. 쥘 힘이 길게 받쳐 주는 대운: ${gripCycles(grip)}`, basis: "『삼명통회』 권6 재다신약",
    },
    // "財多身弱，要印扶身"의 인성(문서, 이름, 윗사람의 보살핌)을 오늘의 간판과 본사로 옮긴 말이다.
    grip && {
      id: "business", title: "사업하는 방식", method: "우리 방식",
      lead: "혼자 다 끌고 가기보다 이름난 간판을 달고 하는 사업이 맞습니다.",
      lines: ["돈 글자는 많은데 나를 받치는 힘이 약한 사주(재다신약)입니다.", "이런 사주는 받쳐 주는 인성이 있어야 돈을 감당합니다. 인성은 문서와 이름, 윗사람의 도움이라 사업에서는 간판과 본사, 정해진 방식으로 봅니다."],
      value: "재다신약이라 혼자 다 끌고 가는 사업보다 프랜차이즈처럼 이름난 간판과 본사의 도움을 받는 사업이 맞음. 까닭: 받쳐 주는 인성이 있어야 돈을 감당하는데, 인성은 문서와 이름, 윗사람의 도움을 뜻함", basis: "『삼명통회』 권6 재다신약, 인성의 뜻",
    },
    giftLines.length && {
      id: "gift", title: isAdult && gifts.seat ? (gifts.hands ? "돈방석과 손재주" : "돈방석") : "손재주",
      lead: isAdult && gifts.seat ? `돈방석에 앉은 사주입니다.${gifts.hands ? " 손재주도 타고났습니다." : ""}` : "손재주를 타고났습니다.",
      lines: giftLines, value: giftLines.join(" "), basis: "일지의 재성, 식상",
    },
    // 앞은 옛 책의 천주이고, 음식 장사와 섞는 음식은 거기서 넓힌 말이다.
    kitchen && {
      id: "food", title: "음식 복", method: "우리 방식",
      lead: `먹을 복과 음식 솜씨를 타고났습니다.${isAdult && kitchen.earthRole ? " 여러 재료를 한데 섞어 만드는 음식이 잘 맞습니다." : ""}`,
      lines: [`${kitchen.seats.join(", ")}에 하늘의 부엌이라는 천주(${kitchen.branch})가 있습니다.`, isAdult && kitchen.earthRole && `${withParticle(kitchen.earthRole, "을", "를")} 뜻하는 글자가 흙입니다. 흙은 다른 네 기운을 한데 모아 이루어 주는 기운이라, 섞고 버무리는 일로 봅니다.`].filter(Boolean),
      value: `하늘의 부엌이라는 천주(${kitchen.branch})가 ${kitchen.seats.join(", ")}에 있어 먹을 복과 음식 솜씨가 있음.${isAdult && kitchen.earthRole ? ` ${withParticle(kitchen.earthRole, "을", "를")} 뜻하는 글자가 토이고, 토는 다른 네 기운을 한데 모아 이루어 주는 기운이라 비빔밥이나 만두소처럼 여러 재료를 섞어 만드는 음식이 맞음` : ""}`, basis: "『신봉통고』와 『삼명통회』 권6 천주, 『삼명통회』 권1 토",
    },
    {
      id: "months", title: "달마다의 흐름", lead: "", lines: [],
      value: `묶어 보면 ${monthRuns(months)}. 한 달씩 보면 ${months.map(({ year, from, pillar, meets, flow }) => {
        const seats = meets.clashes.filter((seat) => ["월지", "일지"].includes(seat));
        return `${year}년 ${Number(from.slice(5, 7))}월 ${Number(from.slice(8))}일부터 ${pillar} ${flowWord(flow)}(${meets.letters.map(({ group }) => group).join("·")}${seats.length ? `, ${seats.join("·")}와 충` : ""})`;
      }).join(", ")}`, basis: "월주, 대운과 세운에 쓰는 판정",
    },
    {
      id: "document", title: isAdult ? "문서와 계약" : "공부와 자격",
      lead: papers.length ? `${leadYears(papers)}에 ${withParticle(paperName, "이", "가")} 좋습니다.` : checks.length ? `${leadYears(checks)}에는 ${isAdult ? "문서운이 안 좋으니 계약을 조심하세요" : "공부운이 안 좋으니 양을 줄이고 기본을 챙기세요"}.` : stars.literary.seats.length ? "글과 배움을 돕는 기운을 타고났습니다." : "",
      lines: [yearLine(`${paperName}이 좋은 해`, papers), yearLine(`${paperName}이 ${checkName}`, checks), ...paperWhy, seatLine("글과 배움을 돕는 문창귀인", stars.literary)],
      value: `${paperName}이 좋은 해: ${listYears(papers)}. ${paperName}이 ${checkName}: ${listYears(checks)}. ${paperWhy.map((line) => `${line} `).join("")}문창귀인은 ${seatText(stars.literary)}`, basis: "십성, 『명리탐원』 문창",
    },
    {
      id: "move", title: "이동과 여행", ...(outing.side && !stars.horse.seats.length && { method: "우리 방식" }),
      lead: travels.length ? `${leadYears(travels)}에 이동수가 있습니다.` : outingLead,
      lines: [outing.side && `${outingLead} ${outing.why}.`, seatLine("돌아다니는 기운인 역마", stars.horse), yearLine("역마가 드는 해", horses), yearLine("일하는 자리나 사는 자리가 움직이는 해(충)", moves), "움직이는 해는 좋고 나쁨이 아니라 변화가 생기는 해입니다."].filter(Boolean),
      value: `${outing.side ? `${outingLead} 까닭: ${outing.why}. ` : ""}역마는 ${seatText(stars.horse)}. 역마가 드는 해: ${listYears(horses)}. 일하는 자리나 사는 자리가 움직이는 해: ${listYears(moves)}`, basis: "『연해자평』 역마, 충, 십성",
    },
    {
      id: "hobby", title: "기운을 살리는 취미", lead: `${withParticle(hobby.names.filter((_, index) => index % (hobby.elements.length + 1) === 0).slice(0, 2).map(({ name }) => name).join(", "), "이", "가")} 잘 맞습니다.`,
      lines: [
        ...hobby.elements.map((element) => `${elementNature[element]} 기운의 취미: ${hobby.names.filter((item) => item.element === element).map(({ name }) => name).join(", ")}`),
        `이 사람에게 필요한 기운은 ${hobby.elements.map((element, index) => `${elementNature[element]}(${hobby.groups[index]})`).join(", ")}입니다.`,
      ],
      value: `${hobby.names.map(({ element, name }) => `${name}(${element})`).join(", ")}. 필요한 기운: ${hobby.elements.map((element, index) => `${element}(${hobby.groups[index]})`).join(", ")}`, basis: "용신과 십성, 『오행대의』에서 넓힌 오행별 취미",
    },
    {
      id: "charm", title: isAdult ? "인기와 매력" : "친구와 재주",
      lead: stars.flower.seats.length ? "사람을 끄는 매력을 타고났습니다." : stars.canopy.seats.length ? "혼자 파고드는 재주를 타고났습니다." : flowers.length ? `${leadYears(flowers)}에 인기가 오릅니다.` : "",
      lines: [seatLine("사람을 끄는 기운인 도화", stars.flower), yearLine("도화가 드는 해", flowers), isAdult && flowers.length && "도화가 드는 해는 인기가 오르지만 술과 이성, 놀러 쓰는 돈은 조심할 때입니다.", seatLine("혼자 파고드는 기운인 화개", stars.canopy)].filter(Boolean),
      value: `도화는 ${seatText(stars.flower)}. 도화가 드는 해: ${listYears(flowers)}. 화개는 ${seatText(stars.canopy)}`, basis: "『삼명통회』 함지, 『연해자평』 화개",
    },
    {
      id: "noble", title: "귀인",
      lead: stars.noble.seats.length ? "돕는 사람을 타고난 사주입니다." : nobles.length ? `${leadYears(nobles)}에 돕는 사람이 들어옵니다.` : "",
      lines: [seatLine("돕는 사람을 뜻하는 천을귀인", stars.noble), yearLine("귀인이 드는 해", nobles)],
      value: `천을귀인은 ${seatText(stars.noble)}. 귀인이 드는 해: ${listYears(nobles)}`, basis: "『삼명통회』 천을귀인",
    },
    isAdult && {
      id: "meeting", title: "인연이 드는 해", lead: meetings.length ? `${leadYears(meetings)}에 인연이 들어옵니다.` : "",
      lines: meetings.map(meetingText), value: meetings.map(meetingText).join(", ") || "앞으로 10년 안에는 뚜렷한 해가 없음", basis: "십성, 일지 육합",
    },
    isAdult && {
      id: "children", title: "자녀 노래", lead: children ? childrenLead(children) : "",
      lines: children ? [`자녀를 뜻하는 ${children.element}의 기운이 태어난 시에서 ${children.stage}의 자리입니다.`, "옛날 집안의 수라 재미로 보는 값입니다."] : ["태어난 시를 알면 볼 수 있습니다."],
      value: children ? `자녀를 뜻하는 ${children.element}의 기운이 태어난 시에서 ${children.stage}. 옛 노래의 수는 ${children.count}. 순서는 ${children.order}` : "태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식",
    },
    {
      id: "body", title: "건강", lead: body.self ? `${body.self.part} 쪽을 먼저 챙기세요.` : body.none.length ? `${withParticle(body.none.map((element) => elementNature[element]).join(", "), "이", "가")} 겉에 없어 ${organNames(body.none)} 쪽을 조심하세요.` : `${withParticle(body.many.map((element) => elementNature[element]).join(", "), "이", "가")} 가장 많아 ${organNames(body.many)} 쪽을 조심하세요.`,
      lines: [body.self && `나를 뜻하는 글자는 ${analysis.dayMaster.stem}(${analysis.dayMaster.element})이고, 맡은 자리는 ${body.self.part}입니다. 타고난 힘이 약해 먼저 챙길 자리로 봅니다. ${body.self.signs}도 살피세요.`, `가장 많은 오행: ${organs(body.many)}`, `겉에 없는 오행: ${organs(body.none) || "없음"}`, "전통 오행의 짝이며 건강 상태를 판단하는 값이 아닙니다."].filter(Boolean),
      value: `${body.self ? `먼저 챙길 곳: ${body.self.part}(약한 일간 ${analysis.dayMaster.stem}이 맡은 자리), 살필 것: ${body.self.signs}. ` : ""}가장 많은 오행: ${organs(body.many)}. 겉에 없는 오행: ${organs(body.none) || "없음"}`, basis: "『삼명통회』 권7 일간의 몸자리, 오행의 장부 짝",
    },
    {
      id: "hazard", title: "조심할 곳", lead: body.hazard ? `${withParticle(elementHazards[body.hazard], "을", "를")} 조심하세요.` : "",
      lines: body.hazard ? [`${withParticle(body.hazard, "이", "가")} 겉에 둘 이상 있고, 이 사람에게 부담스러운 기운입니다.`] : [],
      value: body.hazard ? `${body.hazard}(${elementHazards[body.hazard]}). 겉에 둘 이상 있고 부담스러운 기운` : "따로 짚을 곳 없음", basis: "오행의 물상",
    },
    {
      id: "samjae", title: "삼재(민속)",
      lead: samjaeNear ? `${samjae.isNow ? "올해는" : "내년은"} ${samjaeNear.name}입니다. ${samjaeNear.advice}` : `지금은 삼재가 아니고, 다음 삼재는 ${samjae.years[0].year}~${samjae.years[2].year}년입니다.`,
      lines: [...samjae.years.map(({ year, name, advice }) => `${year}년 ${name}: ${advice}`), "띠만 보는 민간 풍속이라 대운과 세운의 좋음, 보통, 나쁨에는 넣지 않습니다."],
      value: `${samjae.isNow ? "지금 삼재에 들어 있음" : "지금은 삼재가 아님"}. ${samjae.isNow ? "이번" : "다음"} 삼재: ${samjaeText}. 띠만 보는 민간 풍속이라 대운과 세운의 판정에는 넣지 않음`, basis: "『동국세시기』, 『한국민족문화대백과사전』 삼재",
    },
    {
      id: "late", title: "말년", lead: lateCycles.length ? `${lateCycles.map(({ from, flow }) => `만 ${from}~${from + 9}세는 ${flow.label}`).join(", ")}입니다.` : "",
      lines: [...lateCycles.map(({ from, pillar, flow }) => `만 ${from}~${from + 9}세 ${pillar} 대운: ${flowWord(flow)}`), hour ? `말년을 뜻하는 태어난 시의 십성: ${hourGods.join(", ")}` : "태어난 시를 알면 더 볼 수 있습니다."],
      value: `${hour ? `시주 ${hour.stem}${hour.branch}, 천간 ${hourGods[0]}, 지지 ${hourGods[1]}` : "태어난 시를 몰라 시주는 볼 수 없음"}. 예순 무렵부터의 대운: ${lateCycles.map(({ from, pillar, flow }) => `만 ${from}~${from + 9}세 ${pillar} ${flowWord(flow)}`).join(", ") || "계산한 값이 없음"}`, basis: "시주, 대운",
    },
    {
      id: "token", title: "행운의 색과 방향, 숫자", lead: `${luckyElements.map((element) => elementTokens[element].split(", ").slice(0, 2).join("과 ")).join(", ")}입니다.`,
      lines: luckyElements.map((element) => `${element}: ${elementTokens[element]}`),
      value: luckyElements.map((element) => `${element}(${elementTokens[element]})`).join(", "), basis: "용신, 오행의 색과 방위, 하도의 수",
    },
  ].filter(Boolean).map(withMethod);
}

// 두 사람. 인연의 해는 두 사람 모두에게 신호가 있는 해만 고른다.
function readPairTopics(mine, theirs, relation) {
  const thisYear = new Date().getFullYear();
  const people = [mine, theirs];
  if (!["연인", "부부", "썸"].includes(relation) || people.some((analysis) => topicAge(analysis, thisYear) < 19)) return [];
  const [a, b] = people.map((analysis) => readMeetingYears(analysis));
  const shared = a.map((item, index) => ({ year: item.year, mine: item, theirs: b[index] })).filter((item) => item.mine.signs.length && item.theirs.signs.length && !item.mine.moves && !item.theirs.moves)
    .sort((x, y) => y.mine.signs.length + y.theirs.signs.length - x.mine.signs.length - x.theirs.signs.length || x.year - y.year).slice(0, 3).sort((x, y) => x.year - y.year);
  const alone = (items) => bestYears(items, 2).map(meetingText).join(", ") || "뚜렷한 해 없음";
  const children = mine.input.gender === theirs.input.gender ? [] : people.map(readChildren);
  const known = children.filter(Boolean);
  const counts = known.map(({ count }) => count).sort((x, y) => x - y);
  const wealth = people.map(readWealth), grips = people.map(readGrip);
  // 이름을 모르거나 두 이름이 같으면 "나", "상대"로 부른다.
  const names = people.map(({ input }) => String(input.name || "").trim());
  const hasNames = names.every((name) => /[가-힣]$/.test(name) && name !== "이름 없음") && names[0] !== names[1];
  const who = hasNames ? names : ["나", "상대"];
  const is = who.map((name) => withParticle(name, "은", "는"));
  const oneLine = (items) => leadYears(bestYears(items, 2)) || "뚜렷한 해 없음";
  const range = counts.length ? (counts[0] === counts.at(-1) ? `${counts[0]}` : `${counts[0]}에서 ${counts.at(-1)}`) : "";
  const most = counts.at(-1), least = counts[0];
  return [
    {
      id: "wedding", title: relation === "부부" ? "두 사람이 가까워지는 해" : relation === "썸" ? "인연이 깊어지는 해" : "결혼 시기",
      lead: shared.length ? `${leadYears(shared)}${relation === "부부" ? "에 두 사람이 가까워집니다" : relation === "썸" ? "에 두 사람의 인연이 깊어집니다" : "이 결혼하기 좋은 때입니다"}.` : `앞으로 10년 안에 겹치는 해는 없고, ${is[0]} ${oneLine(a)}, ${is[1]} ${oneLine(b)}입니다.`,
      lines: shared.length ? shared.map((item) => `${item.year}년: ${who[0]} ${item.mine.signs.join(", ")} / ${who[1]} ${item.theirs.signs.join(", ")}`) : [`${who[0]}: ${alone(a)}`, `${who[1]}: ${alone(b)}`],
      value: shared.length ? `두 사람 모두 인연의 신호가 있는 해: ${shared.map((item) => `${item.year}년(${who[0]} ${item.mine.signs.join(", ")} / ${who[1]} ${item.theirs.signs.join(", ")})`).join(", ")}` : `앞으로 10년 안에 신호가 겹치는 해는 없음. ${who[0]}: ${alone(a)}. ${who[1]}: ${alone(b)}`, basis: "십성, 일지 육합",
    },
    relation !== "썸" && children.length && {
      id: "children", title: "자녀 노래",
      lead: !known.length ? "" : !most ? "옛 노래로는 늦게 얻거나 하나를 귀하게 여기는 자리입니다." : `옛 노래로 세면 자녀는 ${least && least !== most ? `${least}~${most}` : most}명입니다.`,
      lines: known.length ? [...children.map((item, index) => `${who[index]}: ${item ? childrenLead(item) : "태어난 시를 알면 볼 수 있습니다."}`), "옛날 집안의 수라 재미로 보는 값입니다."] : ["두 사람 가운데 한 사람이라도 태어난 시를 알면 볼 수 있습니다."],
      value: known.length ? `${children.map((item, index) => `${who[index]}: ${item ? `옛 노래의 수 ${item.count}(${item.stage}), ${item.order}` : "태어난 시를 모름"}`).join(" / ")}. 두 사람을 합쳐 보면 ${range}` : "두 사람 모두 태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식",
    },
    {
      id: "wealth", title: "함께 모으는 재산",
      lead: wealth[0].lean === wealth[1].lean ? `두 사람 모두 ${withParticle(wealth[0].lean, "이", "가")} 어울립니다.` : `${is[0]} ${wealth[0].lean}, ${is[1]} ${withParticle(wealth[1].lean, "이", "가")} 어울립니다.`,
      lines: [...wealth.map(({ shape, why }, index) => `${who[index]}: ${shape}. ${why}입니다.`), ...grips.map((grip, index) => grip && `${is[index]} 돈은 타고났지만 쥘 힘이 약합니다. ${leadYears(grip.roots)}에 쥘 힘이 생깁니다.`)].filter(Boolean),
      value: wealth.map(({ shape, lean }, index) => `${who[index]}: ${shape}, ${lean}${grips[index] ? `. 재다신약이라 돈이 들어오는 해(${listYears(grips[index].money)})와 쥘 힘이 생기는 해(${listYears(grips[index].roots)})를 나눠 봄. 쥘 힘이 길게 받쳐 주는 대운: ${gripCycles(grips[index])}` : ""}`).join(" / "), basis: "십성",
    },
  ].filter(Boolean).map(withMethod);
}

const topicsPrompt = (topics) => (topics.length ? `\n\n[더 보는 주제] 앞으로 10년의 해는 올해부터 센다\n${topics.map(({ id, title, value, basis, method }) => `- ${title}: ${value.replace(/\.$/, "")}. (${method ? `${method}${method === "우리 방식" ? `: ${methodParts[id]}` : ""}, ` : ""}근거: ${basis})`).join("\n")}` : "");
