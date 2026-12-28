// 출산 날짜의 열 항목. 항목마다 10점씩 매겨 더한다. 무엇을 보는지는 전해 오는 방법이고, 10점으로 나누는 방법은 앱이 정한 것이다.
// 기준과 근거는 docs/naming-rules.md의 "출산 날짜".
const pointsPerItem = 10;
const goodPoints = 8;
export const scoreRule = "열 항목을 10점씩 더해 100점입니다. 부모 사주를 넣지 않으면 아홉 항목의 점수를 100점으로 맞춥니다. 무엇을 보는지는 명리학에서 전해 오는 기준입니다.";

const seatNames = { year: "연지", month: "월지", day: "일지", hour: "시지" };
const stemSeatNames = { year: "연간", month: "월간", hour: "시간" };
const clashes = ["자오", "축미", "인신", "묘유", "진술", "사해"];
const unions = ["자축", "인해", "묘술", "진유", "사신", "오미"];
const triads = ["신자진", "인오술", "사유축", "해묘미"];
// 형은 『삼명통회』 권2 논삼형, 해는 권2 논육해, 파는 권3 파살의 짝이다. 파살은 합이 되는 인해와 사신을 빼고 넷만 든다.
const harms = {
  형: ["인사", "사신", "축술", "술미", "자묘", "진진", "오오", "유유", "해해"],
  해: ["자미", "축오", "인사", "묘진", "신해", "유술"],
  파: ["묘오", "축진", "자유", "미술"],
};
const has = (pairs, a, b) => pairs.includes(a + b) || pairs.includes(b + a);
const harmNames = (a, b) => Object.keys(harms).filter((name) => has(harms[name], a, b));
const stemUnions = ["갑기", "을경", "병신", "정임", "무계"];
const feeds = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
// 천덕은 태어난 달의 지지마다 정해진 글자, 월덕은 삼합의 양간이다(『삼명통회』 권3 논천월덕).
const heavenVirtue = { 인: "정", 묘: "신", 진: "임", 사: "신", 오: "해", 미: "갑", 신: "계", 유: "인", 술: "병", 해: "을", 자: "사", 축: "경" };
const virtueInStem = "인진사미신술해축";
const moonVirtue = { 신자진: "임", 인오술: "병", 사유축: "경", 해묘미: "갑" };
const groups = { 비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 정재: "재성", 편재: "재성", 정관: "관성", 편관: "관성", 정인: "인성", 편인: "인성" };

const clamp = (value) => Math.max(0, Math.min(pointsPerItem, Math.round(value)));
const seatsOf = (pillars) => Object.keys(seatNames).filter((seat) => pillars[seat]);
const pairsOf = (list) => list.flatMap((item, index) => list.slice(index + 1).map((other) => [item, other]));
// 같은 짝이 되풀이되면 한 번만 적고 몇 번인지 붙인다.
const tally = (list) => [...new Set(list)].map((item) => { const count = list.filter((other) => other === item).length; return count > 1 ? `${item} ${count}번` : item; }).join(", ");
const lastSound = (word) => (word.charCodeAt(word.length - 1) - 0xac00) % 28;
const subject = (word) => `${word}${lastSound(word) ? "이" : "가"}`;
const topic = (word) => `${word}${lastSound(word) ? "은" : "는"}`;
const and = (a, b) => `${a}${lastSound(a) ? "과" : "와"} ${b}`;

function scoreElements({ classic }) {
  const missing = classic.elements.filter(({ count }) => !count).map(({ element }) => element);
  return [(5 - missing.length) * 2, missing.length ? `겉에 드러난 글자에 ${missing.join(", ")} 기운이 없습니다.` : "겉에 드러난 여덟 글자에 다섯 오행이 모두 있습니다."];
}

function scoreClimate({ pillars, classic }) {
  const { first, next } = classic.gods.climate;
  const heldBy = (stem) => (seatsOf(pillars).some((seat) => pillars[seat].stem === stem) ? 2 : classic.elements.some(({ hidden }) => hidden.some((item) => item.stem === stem)) ? 1 : 0);
  const say = ["없습니다", "지지 속에만 있습니다", "천간에 있습니다"];
  const held = heldBy(first.stem), nextHeld = Math.max(0, ...next.map(({ stem }) => heldBy(stem)));
  const points = next.length ? held * 3 + nextHeld * 2 : held * 5;
  return [points, `『궁통보감』이 먼저 꼽는 ${first.stem}(${first.element})${topic(first.element).slice(1)} ${say[held]}.${next.length ? ` 그다음 글자 ${next.map(({ stem, element }) => `${stem}(${element})`).join(", ")}${topic(next.at(-1).element).slice(1)} ${say[nextHeld]}.` : ""}`];
}

function scoreStrength({ dayMaster, classic }) {
  const { helpers, total, roots } = classic.strength;
  const gap = Math.abs(helpers * 2 - total);
  const points = gap <= 1 ? 7 : gap <= 3 ? 5 : gap <= 5 ? 2 : 0;
  return [points + (roots.length ? 3 : 0), `일간 ${dayMaster.stem}${subject(dayMaster.stem).slice(1)} 받는 힘은 ${total}글자 가운데 ${helpers}개이고, 지지에 뿌리가 ${roots.length ? "있습니다" : "없습니다"}.`];
}

function scoreClash({ pillars }) {
  const found = pairsOf(seatsOf(pillars)).filter(([a, b]) => has(clashes, pillars[a].branch, pillars[b].branch));
  return [10 - found.length * 5, found.length ? `${found.map(([a, b]) => `${seatNames[a]} ${and(pillars[a].branch, `${seatNames[b]} ${pillars[b].branch}`)}`).join(", ")}가 충으로 부딪힙니다.` : "네 지지 가운데 충으로 부딪히는 글자가 없습니다."];
}

// periods: 성별마다 첫 여섯 대운의 판정(좋음 1, 보통 0, 나쁨 -1). 풀이의 대운과 같은 판정이다. 보통은 반으로 세고, 성별을 모르면 평균한다.
function scoreLuck({ periods }) {
  const share = (levels) => levels.reduce((sum, level) => sum + (level + 1) / 2, 0) / levels.length;
  const says = periods.map((levels) => [["좋음", 1], ["보통", 0], ["나쁨", -1]].map(([name, value]) => `${name} ${levels.filter((level) => level === value).length}번`).join(", "));
  const points = (periods.reduce((sum, levels) => sum + share(levels), 0) / periods.length) * 10;
  return [points, says.length > 1 && says[0] !== says[1] ? `첫 여섯 대운은 남아면 ${says[0]}, 여아면 ${says[1]}입니다.` : `첫 여섯 대운은 ${says[0]}입니다.`];
}

function scoreRelations({ pillars }) {
  const seats = seatsOf(pillars), branches = seats.map((seat) => pillars[seat].branch);
  const pairs = pairsOf(branches);
  const joined = pairs.filter(([a, b]) => has(unions, a, b)).map(([a, b]) => `${a}${b} 육합`);
  const whole = triads.filter((triad) => [...triad].every((branch) => branches.includes(branch))).map((triad) => `${triad} 삼합`);
  // 충인 짝은 앞 항목에서 셌으므로 여기서는 세지 않는다. 형과 해처럼 겹치는 짝도 한 번만 센다.
  const hurt = pairs.filter(([a, b]) => !has(clashes, a, b) && harmNames(a, b).length).map(([a, b]) => `${a}${b} ${harmNames(a, b).join("·")}`);
  const parts = [joined.length + whole.length && `묶이는 글자: ${tally([...joined, ...whole])}.`, hurt.length && `다치는 글자: ${tally(hurt)}.`].filter(Boolean);
  return [6 + joined.length * 2 + whole.length * 4 - hurt.length * 3, parts.join(" ") || "묶이거나 다치는 글자가 없습니다."];
}

function readTenGods({ pillars, dayMaster }, { getTenGod, stemInfo, branchInfo }) {
  const seats = seatsOf(pillars);
  const stems = seats.filter((seat) => seat !== "day").map((seat) => ({ seat, name: getTenGod(dayMaster, stemInfo(pillars[seat].stem)) }));
  const branches = seats.map((seat) => ({ seat, name: getTenGod(dayMaster, stemInfo(branchInfo(pillars[seat].branch).hidden[0])) }));
  return { stems, branches };
}

function scoreTenGods(chart, tools) {
  const { stems, branches } = readTenGods(chart, tools);
  const counts = {};
  for (const { name } of [...stems, ...branches]) counts[groups[name]] = (counts[groups[name]] || 0) + 1;
  const most = Math.max(...Object.values(counts));
  const which = Object.keys(counts).filter((group) => counts[group] === most);
  return [{ 1: 10, 2: 10, 3: 7, 4: 4, 5: 1 }[most] ?? 0, most <= 2 ? "일곱 글자가 비겁, 식상, 재성, 관성, 인성에 고루 나뉘어 있습니다." : `일곱 글자 가운데 ${which.join(", ")}에 ${most}개가 몰려 있습니다.`];
}

// 격국은 『자평진전』을 따른다. 태어난 달의 지지에서 격을 잡고, 격을 이루는 글자와 깨는 글자를 본다(논용신성패구응).
function readPattern({ pillars, dayMaster }, tools) {
  const { getTenGod, stemInfo, branchInfo } = tools;
  const { hidden } = branchInfo(pillars.month.branch);
  const godOf = (stem) => getTenGod(dayMaster, stemInfo(stem));
  const main = godOf(hidden[0]);
  if (groups[main] === "비겁") return dayMaster.yinyang === "양" && main === "겁재" && "자묘오유".includes(pillars.month.branch) ? "양인격" : "건록월겁격";
  const shown = ["year", "month", "hour"].filter((seat) => pillars[seat]).map((seat) => pillars[seat].stem);
  // 본기가 천간에 드러나면 그것으로, 아니면 드러난 다른 지장간으로 잡고, 아무것도 드러나지 않으면 본기로 잡는다. 비겁은 격으로 잡지 않는다.
  const stem = hidden.find((item) => shown.includes(item) && groups[godOf(item)] !== "비겁") ?? hidden[0];
  return `${godOf(stem)}격`;
}

function judgePattern(name, stems, all, { monthClashed, isColdMetal }) {
  const god = (names, list) => list.some((item) => names.includes(item) || names.includes(groups[item]));
  const count = (group) => all.filter((item) => groups[item] === group).length;
  const makes = {
    정관격: (list) => god(["재성", "인성"], list),
    재격: (list) => god(["정관", "식상"], list),
    인격: (list) => god(["관성", "식상"], list),
    식신격: (list) => god(["재성"], list) || (god(["편관"], list) && god(["인성"], list)),
    편관격: (list) => god(["식신"], list),
    상관격: (list) => god(["재성", "인성"], list),
    양인격: (list) => god(["관성"], list),
    건록월겁격: (list) => (god(["정관"], list) && god(["재성", "인성"], list)) || (god(["재성"], list) && god(["식상"], list)) || (god(["편관"], list) && god(["식신"], list)),
  };
  const breaks = {
    정관격: [god(["상관"], stems) && "상관이 관을 침", monthClashed && "월지가 충을 받음"],
    재격: [god(["편관"], stems) && "편관이 드러남", count("비겁") > count("재성") + 1 && "비겁이 재성보다 많음"],
    인격: [god(["재성"], stems) && count("인성") < 2 && "가벼운 인성을 재성이 누름"],
    식신격: [god(["편인"], stems) && "편인이 식신을 누름", god(["재성"], stems) && god(["편관"], stems) && "재성과 편관이 함께 드러남"],
    편관격: [god(["재성"], stems) && !god(["식신"], all) && "재성은 있고 누르는 식신은 없음"],
    상관격: [god(["정관"], stems) && !isColdMetal && "정관을 만남"],
    양인격: [],
    건록월겁격: [god(["편관"], stems) && god(["인성"], stems) && "편관과 인성이 함께 드러남"],
  };
  const kind = { 정재격: "재격", 편재격: "재격", 정인격: "인격", 편인격: "인격" }[name] ?? name;
  return { made: makes[kind](stems) ? 2 : makes[kind](all) ? 1 : 0, broken: breaks[kind].filter(Boolean) };
}

function scorePattern(chart, tools) {
  const { pillars, dayMaster } = chart;
  const name = readPattern(chart, tools);
  const { stems, branches } = readTenGods(chart, tools);
  const names = (list) => list.map((item) => item.name);
  const { made, broken } = judgePattern(name, names(stems), names([...stems, ...branches]), {
    monthClashed: seatsOf(pillars).some((seat) => seat !== "month" && has(clashes, pillars[seat].branch, pillars.month.branch)),
    isColdMetal: dayMaster.element === "금" && "해자".includes(pillars.month.branch),
  });
  const say = ["격을 이루는 글자가 없습니다", "격을 이루는 글자가 지지에만 있습니다", "격을 이루는 글자가 천간에 있습니다"];
  return [[4, 8, 10][made] - (broken.length ? 4 : 0), `${name}이고 ${say[made]}.${broken.length ? ` 다만 격을 깨는 것이 있습니다: ${broken.join(", ")}.` : ""}`];
}

function scoreStars({ pillars, stars }) {
  const month = pillars.month.branch;
  const seats = seatsOf(pillars);
  const holds = (letter, inStem) => seats.some((seat) => pillars[seat][inStem ? "stem" : "branch"] === letter);
  const triad = triads.find((item) => item.includes(month));
  const virtues = [holds(heavenVirtue[month], virtueInStem.includes(month)) && "천덕귀인", holds(moonVirtue[triad], true) && "월덕귀인"].filter(Boolean);
  const found = [stars.noble.seats.length && "천을귀인", ...virtues, stars.literary.seats.length && "문창귀인"].filter(Boolean);
  return [(stars.noble.seats.length ? 5 : 0) + (virtues.length ? 2.5 : 0) + (stars.literary.seats.length ? 2.5 : 0), found.length ? `${subject(found.join(", "))} 있습니다.` : "천을귀인, 천덕귀인, 월덕귀인, 문창귀인이 없습니다."];
}

// 부모 한 사람마다 10점: 일간의 사이 4점, 일지의 사이 3점, 아기의 용신을 겉에 둘 이상 가졌으면 3점. 두 사람이면 평균한다.
function scoreParents({ pillars, dayMaster, needs, parents }) {
  const results = parents.map(({ who, dayMaster: theirs, pillars: their, elements }) => {
    const near = has(stemUnions, theirs.stem, dayMaster.stem) ? "합하는 사이" : theirs.element === dayMaster.element ? "같은 기운" : feeds[theirs.element] === dayMaster.element || feeds[dayMaster.element] === theirs.element ? "돕는 사이" : "";
    const a = pillars.day.branch, b = their.day.branch;
    const hurt = [has(clashes, a, b) && "충", ...harmNames(a, b)].filter(Boolean);
    const gives = needs.targets.filter((element) => elements.find((item) => item.element === element).count >= 2);
    return {
      points: (near ? 4 : 0) + (hurt.length ? 0 : 3) + (gives.length ? 3 : 0),
      detail: `${who}와는 일간이 ${near || "누르는 사이"}이고, 일지는 ${hurt.length ? `${hurt.join("·")}로 부딪힙니다` : "부딪히지 않습니다"}.${gives.length ? ` 아기의 용신 ${gives.join(", ")} 기운을 많이 가졌습니다.` : ""}`,
    };
  });
  return [results.reduce((sum, { points }) => sum + points, 0) / results.length, results.map(({ detail }) => detail).join(" ")];
}

const items = [
  ["elements", "오행의 고름", "겉에 드러난 오행 하나마다 2점", scoreElements],
  ["climate", "계절에 필요한 글자", "『궁통보감』이 먼저 꼽는 글자 6점, 그다음 글자 4점(그다음이 없으면 먼저 꼽는 글자가 10점). 지지 속에만 있으면 절반", scoreClimate],
  ["strength", "힘의 균형", "일간을 돕는 글자가 절반에 가까울수록 7점까지, 지지에 뿌리가 있으면 3점", scoreStrength],
  ["clash", "충 없음", "충이 없으면 10점, 하나면 5점, 둘부터 0점", scoreClash],
  ["luck", "대운", "첫 여섯 대운을 풀이와 같은 판정으로 보아 좋음은 1, 보통은 0.5, 나쁨은 0으로 센 비율", scoreLuck],
  ["relations", "합과 형·파·해", "6점에서 시작해 육합마다 2점, 삼합이면 4점을 더하고, 형·파·해인 짝마다 3점을 뺌. 『삼명통회』 기준", scoreRelations],
  ["tengods", "십성의 고름", "한쪽에 몰린 글자가 둘까지면 10점, 셋이면 7점, 넷이면 4점, 다섯이면 1점", scoreTenGods],
  ["pattern", "격국", "『자평진전』 기준. 격을 이루는 글자가 천간에 있으면 10점, 지지에만 있으면 8점, 없으면 4점이고, 격을 깨는 것이 있으면 4점을 뺌. 유파마다 보는 법이 다름", scorePattern],
  ["stars", "귀인", "천을귀인 5점, 천덕이나 월덕귀인 2.5점, 문창귀인 2.5점이고 합은 반올림. 유파마다 보는 법이 다름", scoreStars],
  ["parents", "부모 사주와의 어울림", "부모마다 일간이 돕는 사이면 4점, 일지가 부딪히지 않으면 3점, 아기의 용신을 둘 이상 가졌으면 3점. 두 사람이면 평균", scoreParents],
];

// chart: { pillars, dayMaster, classic, needs, periods, stars, parents }, tools: { getTenGod, stemInfo, branchInfo }
export function scoreChart(chart, tools) {
  const parts = items.filter(([id]) => id !== "parents" || chart.parents.length).map(([id, label, how, judge]) => {
    const [raw, detail] = judge(chart, tools);
    const points = clamp(raw);
    return { id, label, points, max: pointsPerItem, met: points >= goodPoints, detail, how };
  });
  const sum = parts.reduce((total, { points }) => total + points, 0);
  return { parts, met: parts.filter(({ met }) => met).length, total: parts.length, score: Math.round((sum / (parts.length * pointsPerItem)) * 100) };
}
