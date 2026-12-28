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
const elementTokens = { 목: "푸른색, 동쪽, 3과 8", 화: "붉은색, 남쪽, 2와 7", 토: "노란색, 가운데, 5와 10", 금: "흰색, 서쪽, 4와 9", 수: "검은색, 북쪽, 1과 6" };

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

const heavenVirtue = { 인: "정", 묘: "신", 진: "임", 사: "신", 오: "해", 미: "갑", 신: "계", 유: "인", 술: "병", 해: "을", 자: "사", 축: "경" };
const heavenVirtueInStem = "인진사미신술해축";
const moonVirtue = { 신자진: "임", 인오술: "병", 사유축: "경", 해묘미: "갑" };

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
  // 천덕은 태어난 달의 지지마다 정해진 글자(천간이거나 지지), 월덕은 삼합의 양간이다(『삼명통회』 권3 논천월덕).
  const month = pillars.month.branch;
  const holds = (letter) => Object.values(pillars).some((pillar) => pillar && (heavenVirtueInStem.includes(month) ? pillar.stem : pillar.branch) === letter);
  const holdsStem = (letter) => Object.values(pillars).some((pillar) => pillar?.stem === letter);
  const [triad] = triads.find(([group]) => group.includes(month));
  return {
    virtues: [holds(heavenVirtue[month]) && "천덕귀인", holdsStem(moonVirtue[triad]) && "월덕귀인"].filter(Boolean),
    flower: { branch: flower, seats: seatsOf((branch) => branch === flower, others) },
    horse: { branch: horse, seats: seatsOf((branch) => branch === horse, others) },
    canopy: { branch: canopy, seats: seatsOf((branch) => branch === canopy, others) },
    noble: { branch: [...nobles].join(", "), seats: seatsOf((branch) => nobles.includes(branch)) },
    literary: { branch: literary, seats: seatsOf((branch) => branch === literary) },
  };
}

// 네 자리의 덕. 『자평진전』 논궁분용신배육친의 평주는 반가운 글자가 해와 달에 모이면 집안과 부모의 덕, 날에 있으면 배우자의 덕, 시에 있으면 자녀의 덕과 말년이 좋다고 본다.
// 배우자와 자녀는 같은 책 논처자의 말대로 자리와 별(십성)을 함께 본다. 형제는 『천리명고』 육친편을 따라 비겁이 반가운지로 본다.
function readKin(analysis) {
  const { dayMaster, pillars, classic, input } = analysis;
  const valueOf = (element) => Math.sign(judgeElement(classic.gods, element).value);
  const seatValue = (seat) => valueOf(stemInfo(branchInfo(pillars[seat].branch).hidden[0]).element);
  // 해와 달은 두 글자 가운데 하나라도 반가우면 덕이 있다고 본다. 책이 월령과 연간("提綱得力，或年干有用"), 월의 글자("在於月上")를 함께 말하기 때문이다.
  const pillarValue = (seat) => Math.max(seatValue(seat), valueOf(stemInfo(pillars[seat].stem).element));
  const starOf = (group) => valueOf(elementOfGroup(dayMaster.element, group));
  const isClash = (a, b) => Boolean(pillars[a] && pillars[b]) && branchClashes[pillars[a].branch] === pillars[b].branch;
  const isWoman = input.gender === "여성";
  const both = (seat, star) => ({ seat: seatValue(seat), star: starOf(star), starName: star });
  return {
    home: { year: pillarValue("year"), month: pillarValue("month"), isBroken: isClash("year", "month") },
    spouse: { ...both("day", isWoman ? "관성" : "재성"), isMoved: ["year", "month", "hour"].some((seat) => isClash("day", seat)), isLate: isClash("day", "hour") },
    children: pillars.hour ? both("hour", isWoman ? "식상" : "관성") : null,
    peers: { value: starOf("비겁"), count: countGroup(analysis, "비겁") },
  };
}

// 덕이 크다, 반이다, 기대기 어렵다를 먼저 말하고 까닭을 붙인다.
function kinLines(kin, isAdult) {
  const { home, spouse, children, peers } = kin;
  const good = (value) => value > 0;
  const word = (value) => (value > 0 ? "반가움" : value < 0 ? "부담" : "무난");
  const letters = (value) => (value > 0 ? " 가운데 반가운 글자가 있음" : "에 반가운 글자가 없음");
  const pair = ({ seat, star }, words) => words[Number(good(seat)) + Number(good(star))];
  const items = [
    { name: "집안과 부모 덕", text: good(home.year) && good(home.month) ? "집안과 부모 덕이 큽니다. 어린 시절의 뒷받침이 평생의 밑천입니다." : good(home.month) ? "부모 덕이 있습니다. 집안의 터전보다 부모의 도움이 큽니다." : good(home.year) ? "집안 어른의 덕이 있습니다. 부모에게 기대기보다는 일찍 스스로 섭니다." : "물려받기보다 스스로 일으키는 사주입니다.", more: home.isBroken ? "태어난 해와 달이 부딪혀 집안의 터전을 그대로 잇기보다 새로 시작하는 쪽입니다." : "", why: `태어난 해의 두 글자${letters(home.year)}, 태어난 달의 두 글자${letters(home.month)}${home.isBroken ? ", 두 자리가 충" : ""}` },
    isAdult && { name: "배우자 덕", text: pair(spouse, ["배우자에게 기대기보다 둘이 짐을 나눠 지는 사주입니다.", "반은 있습니다. 도움도 받고 맞춰 줄 일도 있습니다.", "큽니다. 함께 있을 때 일이 풀립니다."]), more: spouse.isLate ? "태어난 날과 시가 부딪혀 결혼은 서두르기보다 늦게 하는 편이 맞습니다." : spouse.isMoved ? "배우자 자리가 다른 자리와 부딪혀 떨어져 지내거나 자주 옮길 일이 있으니 서로의 시간을 존중하세요." : "", why: `배우자 자리(일지) ${word(spouse.seat)}, 배우자를 뜻하는 ${spouse.starName} ${word(spouse.star)}${spouse.isLate ? ", 일지와 시지가 충" : spouse.isMoved ? ", 일지가 다른 자리와 충" : ""}` },
    isAdult && children && { name: "자녀 덕", text: pair(children, ["자녀에게 기대기보다 베풀어 주는 사주입니다.", "반은 있습니다. 손이 가는 만큼 힘도 됩니다.", "큽니다. 나이 들수록 자녀가 힘이 됩니다."]), more: "", why: `자녀 자리(시지) ${word(children.seat)}, 자녀를 뜻하는 ${children.starName} ${word(children.star)}` },
    { name: "형제와 동료 덕", text: good(peers.value) ? (peers.count ? "형제와 동료가 힘이 됩니다. 함께 하는 일이 맞습니다." : "형제와 동료의 도움이 꼭 필요한데 사주에는 드러나지 않습니다. 먼저 손을 내밀어 내 편을 만드세요.") : peers.count >= 2 ? "형제와 동료에게 받기보다 나눠 주는 일이 많습니다. 돈과 일의 몫을 처음부터 정하세요." : "크지 않습니다. 혼자 정하고 혼자 움직이는 편이 낫습니다.", more: "", why: `형제와 동료를 뜻하는 비겁 ${word(peers.value)}, 비겁 ${peers.count}개` },
  ];
  return items.filter(Boolean);
}

// 타고난 기질. 『삼명통회』 권7 논성정의 오행마다의 말을 순하게 옮긴다. 셋 이상이면 넘침, 겉에 없으면 모자람으로 본다.
// 『명리약언』은 오행 하나로 성격을 못 박지 말라고 하므로 십성으로 본 성격에 덧붙이는 말로만 쓴다.
const elementTempers = {
  목: { many: "인정이 많고 곧으며 베푸는 데 후합니다", none: "정은 있어도 겉으로 드러내는 데 서툽니다" },
  화: { many: "예의가 바르고 밝지만 넘치면 성미가 급합니다", none: "시작은 해도 끝맺음이 약해지기 쉽습니다" },
  토: { many: "믿음직하고 속이 넓지만 넘치면 고지식합니다", none: "말과 행동을 맞추고 자리를 지키는 일에 공을 들여야 합니다" },
  금: { many: "의리와 결단이 있지만 넘치면 앞뒤를 재지 않고 나섭니다", none: "생각은 많은데 맺고 끊는 결단이 늦습니다" },
  수: { many: "꾀가 많고 배움이 깊지만 넘치면 한곳에 머물지 못합니다", none: "마음이 자주 바뀌고 큰일 앞에서 겁이 납니다" },
};
const chiefDays = ["경진", "임진", "무술", "경술"];
function readTemper({ pillars, classic }) {
  return {
    many: classic.elements.filter(({ count }) => count >= 3).map(({ element }) => element),
    none: classic.elements.filter(({ count }) => !count).map(({ element }) => element),
    isChief: chiefDays.includes(pillars.day.stem + pillars.day.branch),
  };
}

// 재물 그릇. 『삼명통회』 권6 "財多身旺足榮歡", 『적천수』 "何知其人富，財氣通門戶"와 『자평진전』 평주의 "財與食相生".
function readVessel(analysis) {
  if (isWealthHeavy(analysis)) return "";
  const { strength, gods } = analysis.classic;
  const wealth = elementOfGroup(analysis.dayMaster.element, "재성");
  if (strength.label === "강한 편" && groupPresence(analysis, "재성") === "강함") return "돈도 많고 그 돈을 쥘 힘도 있는 사주입니다.";
  if (judgeElement(gods, wealth).value > 0 && countGroup(analysis, "재성") && countGroup(analysis, "식상")) return "재주가 돈으로 이어지는 길이 나 있는 사주입니다.";
  return "";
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
  const plain = [
    { "쌓는 돈": "월급처럼 꾸준히 모이는 돈이 맞습니다.", "굴리는 돈": "장사나 사업처럼 크게 들어오고 나가는 돈이 많습니다.", "쌓는 돈과 굴리는 돈이 반씩": "월급처럼 모이는 돈과 사업처럼 오가는 돈이 함께 있습니다.", "재주로 버는 돈": "타고난 돈복보다 재주가 앞서는 사주라, 재주를 살려 돈을 법니다." }[shape] || "큰돈을 좇기보다 번 돈을 지키는 것이 먼저인 사주입니다.",
    isLandMoney ? "이 사주에서는 돈을 뜻하는 글자가 곧 땅을 뜻하는 흙이라 부동산으로 봅니다." : land && "땅과 문서의 기운이 이 사주에 힘이 되어 부동산으로 봅니다.",
    isHeavy && "돈을 쥘 힘이 약해, 자주 굴리기보다 묶어 두는 쪽이 낫습니다.",
  ].filter(Boolean);
  return { shape, lean, plain, why: `정재 ${steady}개, 편재 ${moving}개, 식상 ${talent}개. ${isLandMoney ? "돈을 뜻하는 재성이 곧 땅을 뜻하는 토입니다. " : ""}${isHeavy ? "돈을 쥘 힘이 약해 묶어 두는 쪽이 낫습니다. " : ""}땅을 뜻하는 토는 ${verdictOf("토").verdict}, 문서를 뜻하는 인성(${seal})은 ${verdictOf(seal).verdict}` };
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
// 화면에 쓰는 말. 제목이 이미 "인연이 들어온다"고 했으므로 그 해마다 다른 점만 적는다.
const yearLabel = ({ dayMaster, pillars, classic }, year) => readFlow(yearGanji(year), dayMaster, pillars, classic.gods).label;
const meetingFlow = { 좋음: "그해 운도 좋습니다.", 보통: "그해 운은 보통입니다.", 나쁨: "그해 운은 나쁘니 서두르지 마세요." };
const meetingPlain = ({ year, signs, moves }, analysis) => {
  const fits = signs.includes("배우자 자리와 육합"), count = signs.length - Number(fits);
  return [
    count > 1 && "배우자를 뜻하는 글자가 둘이라 인연이 더 뚜렷합니다.",
    fits && `배우자 자리와 잘 어울리는 글자${count ? "도" : "가"} 들어옵니다.`,
    meetingFlow[yearLabel(analysis, year)],
    moves && "배우자 자리가 흔들려 사는 곳이나 생활이 함께 바뀌기 쉽습니다.",
  ].filter(Boolean).join(" ");
};
// 말이 같은 해는 한 줄로 묶는다.
const meetingLines = (items, analysis) => [...new Set(items.map((item) => meetingPlain(item, analysis)))].map((text) => `${items.filter((item) => meetingPlain(item, analysis) === text).map(({ year }) => `${year}년`).join(", ")}: ${text}`);
// 왜 그 해인지. 남자는 재성, 여자는 관성이 배우자다.
const meetingWhy = ({ dayMaster, input }) => {
  const isWoman = input.gender === "여성", nature = elementNature[elementOfGroup(dayMaster.element, isWoman ? "관성" : "재성")];
  return `${isWoman ? "여자 사주에서는 직장과 책임을 뜻하는 기운이" : "남자 사주에서는 돈을 뜻하는 기운이"} 배우자도 뜻합니다. 이 사주에서는 ${nature} 기운이라, ${withParticle(nature, "이", "가")} 들어오는 해를 짚었습니다.`;
};

function readBody({ dayMaster, classic }) {
  const most = Math.max(...classic.elements.map(({ count }) => count));
  const many = classic.elements.filter(({ count }) => count === most).map(({ element }) => element);
  const none = classic.elements.filter(({ count }) => !count).map(({ element }) => element);
  // 겉에 둘 이상 있는 부담스러운 오행을 모두 짚는다. 하나만 고르면 같은 수의 다른 오행이 말없이 빠진다. 많은 것부터, 같으면 옛 책에 짝이 적힌 수, 화, 금을 앞에 둔다.
  const order = "수화금목토";
  const heavy = classic.elements.filter(({ element, count }) => count >= 2 && judgeElement(classic.gods, element).verdict === "부담").sort((a, b) => b.count - a.count || order.indexOf(a.element) - order.indexOf(b.element));
  // 같은 책은 "先論日干"이라 해 일간을 먼저 본다. 일간의 힘이 약하면 일간이 맡은 자리부터 짚는다.
  const self = classic.strength.label === "약한 편" ? { part: stemBodies[dayMaster.stem], signs: elementSigns[dayMaster.element] } : null;
  return { many, none, most, self, hazards: heavy.map(({ element, count }) => ({ element, count })) };
}

// 화면의 첫 문장에 쓰는 해. 많으면 이른 셋만 적는다.
const leadYears = (years) => `${years.slice(0, 3).map(({ year }) => `${year}년`).join(", ")}${years.length > 3 ? " 등" : ""}`;
// 화면의 글은 처음 보는 사람이 읽는다. 한자말과 지지의 글자 대신 뜻과 띠의 동물로 풀어 쓴다.
const zodiacAnimals = { 자: "쥐(子)", 축: "소(丑)", 인: "호랑이(寅)", 묘: "토끼(卯)", 진: "용(辰)", 사: "뱀(巳)", 오: "말(午)", 미: "양(未)", 신: "원숭이(申)", 유: "닭(酉)", 술: "개(戌)", 해: "돼지(亥)" };
const joinWith = (list) => list.reduce((text, item) => (text ? `${withParticle(text.replace(/\(.\)$/, ""), "과", "와").replace(/^.*(.)$/, (_, particle) => `${text}${particle}`)} ${item}` : item), "");
const animalYears = (years) => joinWith(years.map(({ year, branch }) => `${zodiacAnimals[branch].slice(0, -3)}해인 ${year}년`));
// 별(신살) 하나를 뜻, 타고났는지, 왜 그 해인지로 풀어 준다. 없는 것은 적지 않는다.
const starLines = ({ name, meaning, seats, born, none, letters, years, comes }) => (seats.length || years.length ? [
  meaning,
  seats.length ? born : none,
  years.length && `${name} 글자는 ${joinWith(letters.map((letter) => zodiacAnimals[letter]))}입니다. 그래서 ${animalYears(years)}에 ${comes}`,
].filter(Boolean) : []);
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
// 근거 줄의 용어에는 짧은 풀이를 붙인다.
const basisWords = { 재다신약: "돈은 많고 힘은 약한 사주", 인성: "문서와 윗사람의 도움", 십성: "나와 다른 글자의 관계", 용신: "이 사주에 필요한 기운", 일지: "태어난 날의 아래 글자", 시주: "태어난 시의 두 글자", 월주: "달의 두 글자", 대운: "십 년마다의 운", 세운: "해마다의 운", 하도: "숫자를 오행에 짝지은 옛 그림", 물상: "오행을 사물에 빗댄 것" };
const explainBasis = (basis) => Object.entries(basisWords).reduce((text, [word, meaning]) => text.replace(new RegExp(`(^|[ ,])${word}`), `$1${word}(${meaning})`), basis);
const withMethod = (topic) => ({ method: topicMethods[topic.id] || "전통", ...topic, basis: explainBasis(topic.basis) });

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
  const natureOrgans = (list) => list.map((element) => `${elementNature[element]}(${elementOrgans[element]})`).join(", ");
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
  const kin = kinLines(readKin(analysis), isAdult), temper = readTemper(analysis), vessel = isAdult ? readVessel(analysis) : "";
  const temperLines = [
    ...temper.many.map((element) => `${elementNature[element]} 기운이 많아 ${elementTempers[element].many}.`),
    ...temper.none.map((element) => `${elementNature[element]} 기운이 드러나지 않아 ${elementTempers[element].none}.`),
    temper.isChief && "태어난 날이 괴강이라 총명하고 결단이 빠르며, 남의 밑보다 앞에 서는 일이 맞습니다.",
  ].filter(Boolean);
  const samjae = readSamjae(analysis);
  const samjaeText = samjae.years.map(({ year, name, label }) => `${year}년 ${name}(그해 운은 ${label})`).join(", ");
  const samjaeNear = samjae.years.find(({ year }) => year === (samjae.isNow ? thisYear : thisYear + 1));
  // 첫 문장에서 말한 해는 빼고, 당부가 같은 해는 한 줄로 묶는다.
  const samjaeRest = samjae.years.filter((item) => item !== samjaeNear);
  const samjaeLines = [...new Set(samjaeRest.map(({ advice }) => advice))].map((advice) => `${samjaeRest.filter((item) => item.advice === advice).map(({ year, name }) => `${year}년 ${name}`).join(", ")}: ${advice}`);
  const paperName = isAdult ? "문서운" : "공부운", checkName = isAdult ? "안 좋아 주의할 해" : "안 좋아 양을 줄일 해";
  // 좋다, 안 좋다를 먼저 말하고 까닭을 붙인다. 문서(인성)의 오행은 사람마다 하나라 까닭도 하나다.
  const sealElement = elementOfGroup(analysis.dayMaster.element, "인성");
  const sealWhys = judgeElement(analysis.classic.gods, sealElement).whys;
  const sealWhy = (good) => sealWhys.filter((item) => item.good === good).map(({ why }) => why).join(". ");
  const paperWhy = [
    papers.length && `좋은 까닭: ${isAdult ? "문서" : "공부"}를 뜻하는 ${elementNature[sealElement]} 기운이 ${sealWhy(true)}.`,
    checks.length && `${isAdult ? "주의할" : "무거운"} 까닭: ${isAdult ? "문서 일은 생기지만" : "배울 것은 많아지지만"}, 그 ${elementNature[sealElement]} 기운이 ${sealWhy(false)}.`,
  ].filter(Boolean);
  const isGoodSeal = papers.length > 0;
  const paperLines = papers.length || checks.length ? [`까닭: ${isAdult ? "문서" : "공부"}를 뜻하는 ${elementNature[sealElement]} 기운이 이 사주에는 ${isGoodSeal ? "힘이 됩니다" : "짐이 됩니다"}. ${sealWhy(isGoodSeal)}.`] : [];
  const hobbyNature = joinWith(hobby.elements.map((element) => elementNature[element]));
  const nobleSeats = { "태어난 해": "집안 어른", "태어난 달": "직장 사람", "태어난 날": "배우자나 가까운 사람", "태어난 시": "아랫사람" };
  const hourNames = hour && [...new Set(hourGods.map((god) => readingGroups[readingTenGodGroups[god]].name))].join(", ");
  return [
    temperLines.length && {
      id: "temper", title: "타고난 기질", lead: temperLines[0], lines: temperLines.slice(1), value: temperLines.join(" "), basis: "『삼명통회』 권7 논성정, 권6 괴강",
    },
    {
      id: "kin", title: isAdult ? "부모와 배우자, 자녀 덕" : "부모와 형제 덕", lead: kin[0].text,
      lines: kin.flatMap(({ name, text, more }, index) => [index ? `${name}: ${text}` : "", more].filter(Boolean)),
      value: kin.map(({ name, text, more, why }) => `${name}: ${text}${more ? ` ${more}` : ""} 까닭: ${why}`).join(". "), basis: "『자평진전』 논궁분용신배육친과 논처자, 『천리명고』 육친편, 『연해자평』 충",
    },
    isAdult && {
      id: "wealth", title: "재산 늘리기", lead: `${withParticle(wealth.lean, "이", "가")} 어울립니다.`,
      lines: [...(vessel ? [vessel] : []), ...wealth.plain, ...(grip ? [] : [yearLine("돈 운이 좋은 해", gain), ...(leak.length ? [yearLine("사람 때문에 돈이 나가기 쉬워 주의할 해", leak)] : [])])],
      value: `${vessel ? `${vessel} ` : ""}${wealth.shape}. 어울리는 쪽은 ${wealth.lean}.${wealth.lean.includes("사고파는") ? "" : " 주식처럼 자주 사고파는 쪽은 맞는 쪽으로 꼽히지 않음."} ${wealth.why}. ${grip ? "해마다의 돈은 '돈과 쥘 힘'을 따름" : `돈 운이 좋은 해: ${listYears(gain)}. 사람 때문에 돈이 나가기 쉬워 주의할 해: ${listYears(leak)}`}`, basis: "십성",
    },
    grip && {
      id: "grip", title: "돈과 쥘 힘", lead: `돈은 타고났지만 혼자 다 쥐기에는 힘이 부칩니다. ${leadYears(grip.roots)}에 쥘 힘이 생깁니다.`,
      lines: [yearLine("돈이 들어오는 해", grip.money), yearLine("힘을 보태 주는 해", grip.helps), ...(grip.roots.length > 3 ? [yearLine("쥘 힘이 생기는 해", grip.roots)] : []), `쥘 힘이 길게 이어지는 나이: ${grip.cycles.map(({ from }) => `만 ${from}~${from + 9}세`).join(", ") || "여든 전에는 없음"}`, "돈 글자는 많은데 나를 받쳐 주는 글자가 적은 사주라, 돈이 들어오는 때와 그 돈을 쥘 힘이 생기는 때를 나눠 봅니다."],
      value: `재다신약. 올해부터 12년을 셈. 돈이 들어오는 해: ${listYears(grip.money)}. 힘을 보태 주는 해: ${listYears(grip.helps)}. 쥘 힘이 생기는 해: ${listYears(grip.roots)}. 쥘 힘이 길게 받쳐 주는 대운: ${gripCycles(grip)}`, basis: "『삼명통회』 권6 재다신약",
    },
    // "財多身弱，要印扶身"의 인성(문서, 이름, 윗사람의 보살핌)을 오늘의 간판과 본사로 옮긴 말이다.
    grip && {
      id: "business", title: "사업하는 방식", method: "우리 방식",
      lead: "혼자 다 끌고 가기보다 이름난 간판을 달고 하는 사업이 맞습니다.",
      lines: ["돈 글자는 많은데 나를 받쳐 주는 글자가 적은 사주입니다.", "이런 사주는 이름과 문서, 윗사람의 도움이 있어야 큰돈을 감당합니다. 사업에서는 이름난 간판과 본사, 정해진 방식이 그 도움입니다."],
      value: "재다신약이라 혼자 다 끌고 가는 사업보다 프랜차이즈처럼 이름난 간판과 본사의 도움을 받는 사업이 맞음. 까닭: 받쳐 주는 인성이 있어야 돈을 감당하는데, 인성은 문서와 이름, 윗사람의 도움을 뜻함", basis: "『삼명통회』 권6 재다신약, 인성의 뜻",
    },
    giftLines.length && {
      id: "gift", title: isAdult && gifts.seat ? (gifts.hands ? "돈방석과 손재주" : "돈방석") : "손재주",
      lead: isAdult && gifts.seat ? `돈방석에 앉은 사주입니다.${gifts.hands ? " 손재주도 타고났습니다." : ""}` : "손재주를 타고났습니다.",
      lines: [isAdult && gifts.seat && "태어난 날의 아래 글자는 내가 깔고 앉은 자리입니다. 그 자리에 돈을 뜻하는 글자가 있습니다.", gifts.hands && `재주와 표현을 뜻하는 글자가 ${countGroup(analysis, "식상")}개 있어 손과 말로 하는 일이 잘 풀립니다.`].filter(Boolean), value: giftLines.join(" "), basis: "일지의 돈 글자, 재주 글자",
    },
    // 앞은 옛 책의 천주이고, 음식 장사와 섞는 음식은 거기서 넓힌 말이다.
    kitchen && {
      id: "food", title: "음식 복", method: "우리 방식",
      lead: `먹을 복과 음식 솜씨를 타고났습니다.${isAdult && kitchen.earthRole ? " 여러 재료를 한데 섞어 만드는 음식이 잘 맞습니다." : ""}`,
      lines: [`먹을 복을 뜻하는 별이 ${kitchen.seats.join(", ")}에 있습니다. 옛사람은 이 별을 하늘의 부엌(천주)이라고 불렀습니다.`, isAdult && kitchen.earthRole && `${withParticle(kitchen.earthRole, "을", "를")} 뜻하는 글자가 흙입니다. 흙은 다른 네 기운을 한데 모아 이루어 주는 기운이라, 섞고 버무리는 일로 봅니다.`].filter(Boolean),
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
      lines: [papers.length > 3 && yearLine(`${paperName}이 좋은 해`, papers), checks.length > (papers.length ? 0 : 3) && yearLine(`${paperName}이 ${checkName}`, checks), ...paperLines, stars.literary.seats.length && `글과 배움을 돕는 별(문창귀인)을 ${stars.literary.seats.join(", ")}에 타고나, 글쓰기와 시험공부에 힘이 됩니다.`].filter(Boolean),
      value: `${paperName}이 좋은 해: ${listYears(papers)}. ${paperName}이 ${checkName}: ${listYears(checks)}. ${paperWhy.map((line) => `${line} `).join("")}문창귀인은 ${seatText(stars.literary)}`, basis: "십성, 『명리탐원』 문창",
    },
    {
      id: "move", title: "이동과 여행", ...(outing.side && !stars.horse.seats.length && { method: "우리 방식" }),
      lead: travels.length ? `${leadYears(travels)}에 이동수가 있습니다.` : outingLead,
      lines: [outing.side && travels.length > 0 && outingLead,
        outing.side && !stars.horse.seats.length && (outing.side === "밖" ? "생각하고 쉬는 기운은 이미 넘치고, 움직이고 표현하는 기운이 힘이 되기 때문입니다." : "힘을 밖으로 쓰는 기운은 이미 많고, 쉬고 배우는 기운이 힘이 되기 때문입니다."),
        ...starLines({ name: "역마", meaning: "역마는 여기저기 돌아다니는 기운입니다.", seats: stars.horse.seats, born: `${stars.horse.seats.join(", ")}에 타고나, 한곳에 있기보다 다니는 일이 맞습니다.`, letters: [stars.horse.branch], years: horses, comes: "이사나 출장, 긴 여행이 생기기 쉽습니다." }),
        moves.length && yearLine("일하는 자리나 사는 자리가 바뀌기 쉬운 해", moves), travels.length && "움직이는 해는 좋고 나쁨이 아니라 변화가 생기는 해입니다."].filter(Boolean),
      value: `${outing.side ? `${outingLead} 까닭: ${outing.why}. ` : ""}역마는 ${seatText(stars.horse)}. 역마가 드는 해: ${listYears(horses)}. 일하는 자리나 사는 자리가 움직이는 해: ${listYears(moves)}`, basis: "『연해자평』 역마, 충, 십성",
    },
    {
      id: "hobby", title: "기운을 살리는 취미", lead: `${withParticle(hobby.names.filter((_, index) => index % (hobby.elements.length + 1) === 0).slice(0, 2).map(({ name }) => name).join(", "), "이", "가")} 잘 맞습니다.`,
      lines: [
        `${withParticle(hobbyNature, "은", "는")} 이 사주에 힘이 되는 기운이라, 그 기운을 쓰는 취미를 골랐습니다.`,
        ...hobby.elements.map((element) => [element, hobby.names.filter((item, index) => item.element === element && index % (hobby.elements.length + 1) !== 0)]).filter(([, names]) => names.length)
          .map(([element, names]) => `${elementNature[element]} 기운을 쓰는 다른 취미: ${names.map(({ name }) => name).join(", ")}`),
      ],
      value: `${hobby.names.map(({ element, name }) => `${name}(${element})`).join(", ")}. 필요한 기운: ${hobby.elements.map((element, index) => `${element}(${hobby.groups[index]})`).join(", ")}`, basis: "용신과 십성, 『오행대의』에서 넓힌 오행별 취미",
    },
    {
      id: "charm", title: isAdult ? "인기와 매력" : "친구와 재주",
      lead: stars.flower.seats.length ? "사람을 끄는 매력을 타고났습니다." : stars.canopy.seats.length ? "혼자 파고드는 재주를 타고났습니다." : flowers.length ? `${leadYears(flowers)}에 인기가 오릅니다.` : "",
      lines: [
        ...starLines({ name: "도화", meaning: "도화는 사람의 마음을 끄는 매력입니다.", seats: stars.flower.seats, born: `도화 글자가 ${stars.flower.seats.join(", ")}에 있습니다.`, none: "타고난 사주에는 도화 글자가 없습니다.", letters: [stars.flower.branch], years: flowers, comes: "듭니다." }),
        isAdult && flowers.length && "인기가 오르는 만큼 술과 이성, 놀러 쓰는 돈은 조심하세요.",
        stars.canopy.seats.length && `화개는 혼자 깊이 파고드는 재주입니다. ${stars.canopy.seats.join(", ")}에 타고났습니다.`,
      ].filter(Boolean),
      value: `도화는 ${seatText(stars.flower)}. 도화가 드는 해: ${listYears(flowers)}. 화개는 ${seatText(stars.canopy)}`, basis: "『삼명통회』 함지, 『연해자평』 화개",
    },
    {
      id: "noble", title: "귀인",
      lead: stars.noble.seats.length ? "돕는 사람을 타고난 사주입니다." : nobles.length ? `${leadYears(nobles)}에 돕는 사람이 들어옵니다.` : "",
      lines: [...starLines({
        name: "귀인", meaning: "귀인은 어려울 때 도와주는 사람입니다.", seats: stars.noble.seats,
        born: `귀인 글자가 ${stars.noble.seats.join(", ")}에 있어, ${stars.noble.seats.map((seat) => nobleSeats[seat]).join(", ")} 가운데 도와주는 사람이 있습니다.`,
        none: "타고난 사주에는 귀인 글자가 없어, 귀인이 드는 해에 만납니다.", letters: [...nobleBranches[analysis.dayMaster.stem]], years: nobles, comes: "듭니다.",
      }), stars.virtues.length && `어려움을 덜어 주는 별(${stars.virtues.join(", ")})도 타고나, 힘든 일을 만나도 순하게 넘어갑니다.`].filter(Boolean),
      value: `천을귀인은 ${seatText(stars.noble)}. 귀인이 드는 해: ${listYears(nobles)}. ${stars.virtues.length ? `${withParticle(stars.virtues.join(", "), "이", "가")} 있어 어려운 일을 만나도 순하게 넘어감` : "천덕귀인과 월덕귀인은 없음"}`, basis: "『삼명통회』 권3 천을귀인과 천월덕",
    },
    isAdult && {
      id: "meeting", title: "인연이 드는 해", lead: meetings.length ? `${leadYears(meetings)}에 인연이 들어옵니다.` : "앞으로 10년 안에는 인연이 뚜렷하게 드는 해가 없습니다.",
      lines: meetings.length ? [meetings.some(({ signs }) => signs.some((sign) => sign !== "배우자 자리와 육합")) && meetingWhy(analysis), ...meetingLines(meetings, analysis)].filter(Boolean) : [], value: meetings.map(meetingText).join(", ") || "앞으로 10년 안에는 뚜렷한 해가 없음", basis: "십성, 일지 육합",
    },
    isAdult && {
      id: "children", title: "자녀 노래", lead: children ? childrenLead(children) : "태어난 시를 알면 볼 수 있습니다.",
      lines: children ? [`옛사람은 자녀를 뜻하는 기운이 태어난 시에서 얼마나 힘이 있는지를 열두 단계로 보고 자녀 수를 노래로 외웠습니다. 이 사주는 그 가운데 "${children.stage}" 단계입니다.`, "옛날 집안의 수라 재미로 보는 값입니다."] : [],
      value: children ? `자녀를 뜻하는 ${children.element}의 기운이 태어난 시에서 ${children.stage}. 옛 노래의 수는 ${children.count}. 순서는 ${children.order}` : "태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식",
    },
    {
      id: "body", title: "건강", lead: body.self ? `${body.self.part} 쪽을 먼저 챙기세요.` : body.none.length ? `${body.none.map((element) => elementNature[element]).join(", ")} 기운이 드러나지 않아 ${organNames(body.none)} 쪽을 조심하세요.` : `${body.many.map((element) => elementNature[element]).join(", ")} 기운이 가장 많아 ${organNames(body.many)} 쪽을 조심하세요.`,
      lines: [body.self && `태어난 날의 위 글자가 나를 뜻하고, 글자마다 맡은 몸의 자리가 있습니다. 타고난 힘이 약해 그 자리부터 챙기라고 봅니다. ${body.self.signs}도 살피세요.`, (body.self || body.none.length > 0) && `가장 많은 기운: ${natureOrgans(body.many)}`, body.self && body.none.length && `드러나지 않은 기운: ${natureOrgans(body.none)}`, "옛사람이 다섯 기운에 몸을 짝지은 것이고, 건강 상태를 알려 주는 값은 아닙니다."].filter(Boolean),
      value: `${body.self ? `먼저 챙길 곳: ${body.self.part}(약한 일간 ${analysis.dayMaster.stem}이 맡은 자리), 살필 것: ${body.self.signs}. ` : ""}가장 많은 오행: ${organs(body.many)}. 겉에 없는 오행: ${organs(body.none) || "없음"}`, basis: "『삼명통회』 권7 일간의 몸자리, 오행의 장부 짝",
    },
    {
      id: "hazard", title: "조심할 곳", lead: body.hazards.length ? `${withParticle(body.hazards.map(({ element }) => elementHazards[element]).join(", "), "을", "를")} 조심하세요.` : "",
      lines: body.hazards.length ? [`${body.hazards.map(({ element, count }) => `${elementNature[element]} 기운이 ${count}개`).join(", ")}로 이미 많은데, 이 사주에는 짐이 되는 기운이라 그렇습니다.`] : [],
      value: body.hazards.length ? `${body.hazards.map(({ element }) => `${element}(${elementHazards[element]})`).join(", ")}. 겉에 둘 이상 있고 부담스러운 기운` : "따로 짚을 곳 없음", basis: "오행의 물상",
    },
    {
      id: "samjae", title: "삼재",
      lead: samjaeNear ? `${samjae.isNow ? "올해는" : "내년은"} ${samjaeNear.name}입니다. ${samjaeNear.advice}` : `지금은 삼재가 아니고, 다음 삼재는 ${samjae.years[0].year}~${samjae.years[2].year}년입니다.`,
      lines: ["삼재는 띠마다 12년에 한 번, 세 해 동안 몸가짐을 조심하라는 민속입니다. 들어오는 해가 들삼재, 가운데 해가 누울삼재, 나가는 해가 날삼재입니다.", ...samjaeLines, "사주가 아니라 띠만 보는 것이라, 해마다의 좋음, 보통, 나쁨에는 넣지 않습니다."],
      value: `${samjae.isNow ? "지금 삼재에 들어 있음" : "지금은 삼재가 아님"}. ${samjae.isNow ? "이번" : "다음"} 삼재: ${samjaeText}. 띠만 보는 민간 풍속이라 대운과 세운의 판정에는 넣지 않음`, basis: "『동국세시기』, 『한국민족문화대백과사전』 삼재",
    },
    {
      id: "late", title: "말년", lead: lateCycles.length ? `${lateCycles.map(({ from, flow }) => `만 ${from}~${from + 9}세는 ${flow.label}`).join(", ")}입니다.` : "",
      lines: [...[1, -1].map((tilt) => [tilt, lateCycles.filter(({ flow }) => flow.tilt === tilt)]).filter(([, cycles]) => cycles.length)
        .map(([tilt, cycles]) => `${cycles.map(({ from }) => `만 ${from}~${from + 9}세`).join(", ")}에는 좋은 것과 나쁜 것이 함께 오는데 ${tilt > 0 ? "좋은" : "나쁜"} 쪽이 더 큽니다.`), hour ? `태어난 시는 말년을 뜻합니다. 그 자리에 ${hourNames}이 있습니다.` : "태어난 시를 알면 더 볼 수 있습니다."],
      value: `${hour ? `시주 ${hour.stem}${hour.branch}, 천간 ${hourGods[0]}, 지지 ${hourGods[1]}` : "태어난 시를 몰라 시주는 볼 수 없음"}. 예순 무렵부터의 대운: ${lateCycles.map(({ from, pillar, flow }) => `만 ${from}~${from + 9}세 ${pillar} ${flowWord(flow)}`).join(", ") || "계산한 값이 없음"}`, basis: "시주, 대운",
    },
    {
      id: "token", title: "행운의 색과 방향, 숫자", lead: `${luckyElements.map((element) => elementTokens[element].replaceAll(", ", "·")).join(", ")}입니다.`,
      lines: [`${withParticle(joinWith(luckyElements.map((element) => elementNature[element])), "이", "가")} 이 사주에 힘이 되는 기운이라, 그 기운의 색과 방향, 숫자를 골랐습니다.`],
      value: luckyElements.map((element) => `${element}(${elementTokens[element]})`).join(", "), basis: "용신, 오행의 색과 방위, 하도의 수",
    },
  ].filter(Boolean).map(withMethod);
}

// 두 사람의 태어난 날을 견준다. 합은 어울림, 충은 부딪힘이다(『삼명통회』 권2). 띠끼리의 궁합은 『명리탐원』과 『명리약언』이 근거 없다고 해 보지 않는다.
function readBond(mine, theirs) {
  const [a, b] = [mine, theirs].map(({ dayMaster }) => dayMaster), [x, y] = [mine, theirs].map(({ pillars }) => pillars.day.branch);
  const seats = `${joinWith([zodiacAnimals[x], zodiacAnimals[y]])}${withParticle(zodiacAnimals[y].slice(0, -3), "은", "는").slice(-1)}`;
  const isStemUnion = ["갑기", "을경", "병신", "정임", "무계"].some((pair) => pair === a.stem + b.stem || pair === b.stem + a.stem);
  const names = `${a.stem}(${elementNature[a.element]})과 ${b.stem}(${elementNature[b.element]})`;
  const stemLine = isStemUnion ? `타고난 글자 ${names}은 합이라 서로 끌리고 잘 어울립니다.`
    : a.element === b.element ? `타고난 글자 ${names}은 같은 기운이라 마음이 잘 통하지만 겨루기도 쉽습니다.`
      : feedsElement[a.element] === b.element || feedsElement[b.element] === a.element ? `타고난 글자 ${names}은 한쪽이 다른 쪽을 살려 주는 사이입니다.`
        : `타고난 글자 ${names}은 한쪽이 다른 쪽을 누르는 사이라, 누르는 쪽이 말을 한 번 더 고르면 좋습니다.`;
  const seatLine = readingCombinations[x] === y ? `배우자 자리의 글자 ${seats} 잘 어울리는 짝(육합)이라 함께 지내기 편합니다.`
    : branchClashes[x] === y ? `배우자 자리의 글자 ${seats} 서로 부딪히는 사이(충)라 생활 습관이 자주 부딪힙니다. 각자의 시간과 자리를 정해 두세요.`
      : x !== y && triads.some(([group]) => group.includes(x) && group.includes(y)) ? `배우자 자리의 글자 ${seats} 같은 편(삼합)이라 뜻이 한쪽으로 모입니다.`
        : `배우자 자리의 글자 ${seats} 어울리는 짝(합)도 부딪히는 사이(충)도 아니라 크게 부딪힐 일이 없습니다.`;
  // "男命比肩劫財重者，必擇女命食神傷官重者配之": 비겁이 강한 남자와 식상이 강한 여자를 짝으로 본다.
  const man = [mine, theirs].find(({ input }) => input.gender === "남성"), woman = [mine, theirs].find(({ input }) => input.gender === "여성");
  const isMatched = man && woman && groupPresence(man, "비겁") === "강함" && groupPresence(woman, "식상") === "강함";
  return { isStemUnion, isClash: branchClashes[x] === y, isMatched, lines: [stemLine, seatLine, isMatched && "남자는 제 힘이 강하고 여자는 재주와 표현이 강해, 옛 혼인법에서 짝으로 꼽는 사이입니다."].filter(Boolean) };
}

// 앞으로 10년의 좋음, 보통, 나쁨을 나란히 놓는다. 한 사람의 풀이와 같은 판정을 쓴다.
function readSharedLuck(mine, theirs) {
  const years = topicYears(new Date().getFullYear()).map((item) => {
    const [a, b] = [mine, theirs].map(({ dayMaster, pillars, classic }) => readFlow(item, dayMaster, pillars, classic.gods).level);
    return { ...item, a, b };
  });
  const pick = (test) => years.filter(test);
  const good = pick(({ a, b }) => a > 0 && b > 0), bad = pick(({ a, b }) => a < 0 && b < 0), apart = pick(({ a, b }) => a * b < 0), even = pick(({ a, b }) => !a && !b);
  const together = pick(({ a, b }) => a === b).length;
  return {
    good, bad, apart, even, together,
    lead: good.length ? `${leadYears(good)}은 두 사람의 운이 함께 좋습니다.` : bad.length ? `앞으로 10년 안에 함께 좋은 해는 없고, ${leadYears(bad)}은 함께 조심할 해입니다.` : "앞으로 10년 안에 함께 좋거나 함께 나쁜 해는 없습니다.",
    plain: [`10년 가운데 ${together}년은 두 사람의 운이 같습니다.`, good.length > 3 && yearLine("함께 좋은 해", good), bad.length > (good.length ? 0 : 3) && yearLine("함께 조심할 해", bad), even.length && yearLine("둘 다 보통인 해", even), apart.length && yearLine("한 사람이 좋을 때 다른 사람은 힘든 해(좋은 쪽이 앞장설 해)", apart)].filter(Boolean),
    lines: [`10년 가운데 ${together}년은 두 사람의 운이 같습니다`, yearLine("함께 좋은 해", good), yearLine("함께 조심할 해", bad), yearLine("둘 다 보통인 해", even), yearLine("한 사람이 좋을 때 다른 사람은 힘든 해(좋은 쪽이 앞장설 해)", apart)],
  };
}

// 두 사람. 인연의 해는 두 사람 모두에게 신호가 있는 해만 고른다.
function readPairTopics(mine, theirs, relation) {
  const thisYear = new Date().getFullYear();
  const people = [mine, theirs];
  const bond = readBond(mine, theirs), timing = readSharedLuck(mine, theirs);
  const common = [
    { id: "bond", title: "두 사람의 합과 충", lead: bond.lines[0], lines: bond.lines.slice(1), value: bond.lines.join(" "), basis: "『삼명통회』 권2 합과 충, 『명리탐원』 논남녀합혼" },
    { id: "timing", title: "두 사람의 운때", lead: timing.lead, lines: timing.plain, value: `${timing.lead} ${timing.lines.join(". ")}`, basis: "두 사람의 세운 판정" },
  ].map(withMethod);
  if (!["연인", "부부", "썸"].includes(relation) || people.some((analysis) => topicAge(analysis, thisYear) < 19)) return common;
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
  // 겹치는 해마다 다른 점: 글자가 둘 이상 드는 사람과 두 사람의 그해 운
  const sharedText = ({ year, mine: one, theirs: other }) => {
    const labels = people.map((analysis) => yearLabel(analysis, year)), clear = who.filter((_, index) => [one, other][index].signs.length > 1);
    return `${clear.length ? `${clear.length > 1 ? "두 사람 모두에게" : `${clear[0]}에게`} 그 글자가 둘 이상이라 더 뚜렷합니다. ` : ""}그해 운은 ${labels[0] === labels[1] ? `두 사람 모두 ${labels[0]}` : `${is[0]} ${labels[0]}, ${is[1]} ${labels[1]}`}입니다.`;
  };
  const shortCount = (item) => childrenLead(item).replace(/^옛 노래로(는| 세면 자녀는) /, "");
  const range = counts.length ? (counts[0] === counts.at(-1) ? `${counts[0]}` : `${counts[0]}에서 ${counts.at(-1)}`) : "";
  const most = counts.at(-1), least = counts[0];
  return [
    {
      id: "wedding", title: relation === "부부" ? "두 사람이 가까워지는 해" : relation === "썸" ? "인연이 깊어지는 해" : "결혼 시기",
      lead: shared.length ? `${leadYears(shared)}${relation === "부부" ? "에 두 사람이 가까워집니다" : relation === "썸" ? "에 두 사람의 인연이 깊어집니다" : "이 결혼하기 좋은 때입니다"}.` : `앞으로 10년 안에 겹치는 해는 없고, ${is[0]} ${oneLine(a)}, ${is[1]} ${oneLine(b)}입니다.`,
      lines: shared.length ? ["두 사람 모두에게 배우자를 뜻하는 글자나 배우자 자리와 어울리는 글자가 드는 해입니다.", ...[...new Set(shared.map(sharedText))].map((text) => `${shared.filter((item) => sharedText(item) === text).map(({ year }) => `${year}년`).join(", ")}: ${text}`)]
        : people.flatMap((analysis, index) => meetingLines(bestYears([a, b][index], 2), analysis).map((line) => `${who[index]} ${line}`)),
      value: shared.length ? `두 사람 모두 인연의 신호가 있는 해: ${shared.map((item) => `${item.year}년(${who[0]} ${item.mine.signs.join(", ")} / ${who[1]} ${item.theirs.signs.join(", ")})`).join(", ")}` : `앞으로 10년 안에 신호가 겹치는 해는 없음. ${who[0]}: ${alone(a)}. ${who[1]}: ${alone(b)}`, basis: "십성, 일지 육합",
    },
    relation !== "썸" && children.length && {
      id: "children", title: "자녀 노래",
      lead: !known.length ? "두 사람 가운데 한 사람이라도 태어난 시를 알면 볼 수 있습니다." : new Set(known.map(childrenLead)).size === 1 ? childrenLead(known[0]) : !most ? "옛 노래로는 늦게 얻거나 하나를 귀하게 여기는 자리입니다." : `옛 노래로 세면 자녀는 ${least && least !== most ? `${least}~${most}` : most}명입니다.`,
      lines: known.length ? [...(known.length === 1 ? [`${is[children.indexOf(null)]} 태어난 시를 몰라 한 사람의 사주로만 셌습니다.`] : new Set(known.map(childrenLead)).size === 1 ? ["두 사람의 사주를 따로 세어도 답이 같습니다."] : children.map((item, index) => `${who[index]}의 사주로는 ${shortCount(item)}`)), "옛날 집안의 수라 재미로 보는 값입니다."] : [],
      value: known.length ? `${children.map((item, index) => `${who[index]}: ${item ? `옛 노래의 수 ${item.count}(${item.stage}), ${item.order}` : "태어난 시를 모름"}`).join(" / ")}. 두 사람을 합쳐 보면 ${range}` : "두 사람 모두 태어난 시를 몰라 셀 수 없음", basis: "『자평진전』이 실은 장생목욕가, 『연해자평』 논자식",
    },
    {
      id: "wealth", title: "함께 모으는 재산",
      lead: wealth[0].lean === wealth[1].lean ? `두 사람 모두 ${withParticle(wealth[0].lean, "이", "가")} 어울립니다.` : `${is[0]} ${wealth[0].lean}, ${is[1]} ${withParticle(wealth[1].lean, "이", "가")} 어울립니다.`,
      lines: [...wealth.map(({ plain }, index) => `${who[index]}: ${plain.join(" ")}`), ...grips.map((grip, index) => grip && `${is[index]} 돈은 타고났지만 쥘 힘이 약합니다. ${leadYears(grip.roots)}에 쥘 힘이 생깁니다.`)].filter(Boolean),
      value: wealth.map(({ shape, lean }, index) => `${who[index]}: ${shape}, ${lean}${grips[index] ? `. 재다신약이라 돈이 들어오는 해(${listYears(grips[index].money)})와 쥘 힘이 생기는 해(${listYears(grips[index].roots)})를 나눠 봄. 쥘 힘이 길게 받쳐 주는 대운: ${gripCycles(grips[index])}` : ""}`).join(" / "), basis: "십성",
    },
  ].filter(Boolean).map(withMethod).concat(common);
}

const topicsPrompt = (topics) => (topics.length ? `\n\n[더 보는 주제] 앞으로 10년의 해는 올해부터 센다\n${topics.map(({ id, title, value, basis, method }) => `- ${title}: ${value.replace(/\.$/, "")}. (${method ? `${method}${method === "우리 방식" ? `: ${methodParts[id]}` : ""}, ` : ""}근거: ${basis})`).join("\n")}` : "");
