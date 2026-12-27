// 사주 풀이 규칙: 강약 → 용신(억부 + 조후) → 시기별 전체운·금전운·직장운·컨디션.
// 유파마다 다른 부분이 있어 docs/reading-rules.md의 한 가지 기준으로 고정한다. 오락용이다.

const readingStemWeight = 10;
const readingBranchWeights = { year: 10, month: 30, day: 15, hour: 15 };
const readingGroupOrder = ["비겁", "식상", "재성", "관성", "인성"];
const readingTenGodGroups = { 비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 편재: "재성", 정재: "재성", 편관: "관성", 정관: "관성", 편인: "인성", 정인: "인성" };
const readingCombinations = { 자: "축", 축: "자", 인: "해", 해: "인", 묘: "술", 술: "묘", 진: "유", 유: "진", 사: "신", 신: "사", 오: "미", 미: "오" };
// 조후: 한겨울과 한여름은 강하게, 초겨울과 초여름은 약하게 본다.
const readingClimate = {
  해: { season: "초겨울", need: "화", avoid: "수", power: 1 },
  자: { season: "한겨울", need: "화", avoid: "수", power: 1.5 },
  축: { season: "늦겨울", need: "화", avoid: "수", power: 1.5 },
  사: { season: "초여름", need: "수", avoid: "화", power: 1 },
  오: { season: "한여름", need: "수", avoid: "화", power: 1.5 },
  미: { season: "늦여름", need: "수", avoid: "화", power: 1.5 },
};

function hiddenStemShares(branch) {
  const hidden = branchInfo(branch).hidden;
  const shares = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.25, 0.15] }[hidden.length];
  return hidden.map((stem, index) => ({ stem, share: shares[index] }));
}

// 사주 여덟 글자를 가중치가 붙은 천간 목록으로 편다. 월지는 태어난 계절이라 가장 크게 본다.
function weightedStems(pillars) {
  return Object.entries(pillars)
    .filter(([, pillar]) => pillar)
    .flatMap(([key, pillar]) => [
      { stem: pillar.stem, weight: readingStemWeight, isDayMaster: key === "day" },
      ...hiddenStemShares(pillar.branch).map(({ stem, share }) => ({ stem, weight: readingBranchWeights[key] * share, isDayMaster: false })),
    ]);
}

function toPercent(raw) {
  const total = Object.values(raw).reduce((sum, value) => sum + value, 0) || 1;
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Math.round((value / total) * 100)]));
}

function roundScores(raw) {
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Math.round(value * 10) / 10]));
}

function elementOfGroup(dayElement, group) {
  const from = (map) => Object.keys(map).find((key) => map[key] === dayElement);
  return { 비겁: dayElement, 식상: elementFeeds[dayElement], 재성: elementControls[dayElement], 관성: from(elementControls), 인성: from(elementFeeds) }[group];
}

function groupOfElement(dayElement, element) {
  return readingGroupOrder.find((group) => elementOfGroup(dayElement, group) === element);
}

function judgeStrength(dayMaster, tenGodScore) {
  const groups = Object.fromEntries(readingGroupOrder.map((group) => [group, 0]));
  Object.entries(tenGodScore.raw).forEach(([name, value]) => (groups[readingTenGodGroups[name]] += value));
  const percent = toPercent(groups);
  const total = Object.values(groups).reduce((sum, value) => sum + value, 0) || 1;
  const support = Math.round(((groups.비겁 + groups.인성) / total) * 100);
  const label = support >= 50 ? "신강" : support >= 40 ? "중화" : "신약";
  return { label, support, groups: percent, extreme: support >= 85 || support <= 12 };
}

function judgeUsefulGods(dayMaster, elementScore, strength, monthPillar) {
  const favor = Object.fromEntries(elementOrder.map((element) => [element, 0]));
  const add = (group, value) => (favor[elementOfGroup(dayMaster.element, group)] += value);
  const reasons = [];
  const { groups } = strength;

  if (strength.label === "신약") {
    const drain = ["관성", "식상", "재성"].sort((a, b) => groups[b] - groups[a])[0];
    const main = drain === "재성" ? "비겁" : "인성";
    add(main, 2);
    add(main === "비겁" ? "인성" : "비겁", 1);
    ["관성", "식상", "재성"].forEach((group) => add(group, group === drain ? -2 : -1));
    reasons.push(`일간을 돕는 기운이 ${strength.support}%로 약하고 ${drain}이 가장 많아, 힘을 보태는 ${main}을 우선했습니다.`);
  } else if (strength.label === "신강") {
    const heavy = groups.비겁 >= groups.인성 ? "비겁" : "인성";
    const main = heavy === "인성" ? "재성" : groups.관성 > 0 ? "관성" : "식상";
    ["식상", "재성", "관성"].forEach((group) => add(group, group === main ? 2 : 1));
    ["비겁", "인성"].forEach((group) => add(group, group === heavy ? -2 : -1));
    reasons.push(`일간을 돕는 기운이 ${strength.support}%로 강하고 ${heavy}이 많아, 넘치는 힘을 쓰고 다듬는 ${main}을 우선했습니다.`);
  } else {
    favor[elementScore.weakest.element] += 1;
    favor[elementScore.strongest.element] -= 1;
    reasons.push(`일간을 돕는 기운이 ${strength.support}%로 균형에 가까워, 모자란 ${withParticle(elementScore.weakest.element, "을", "를")} 채우고 많은 ${withParticle(elementScore.strongest.element, "을", "를")} 더는 쪽으로 봤습니다.`);
  }

  const climate = readingClimate[monthPillar.branch];
  if (climate && elementScore.percent[climate.need] < 20) {
    favor[climate.need] += climate.power;
    favor[climate.avoid] -= climate.power / 2;
    reasons.push(`${climate.season}에 태어나 ${climate.need === "화" ? "따뜻한 화" : "시원한 수"} 기운이 필요한데 ${elementScore.percent[climate.need]}%뿐이라 ${climate.need}에 점수를 더했습니다.`);
  } else if (climate) {
    reasons.push(`${climate.season}에 태어났지만 ${climate.need} 기운이 이미 ${elementScore.percent[climate.need]}%라 계절 보정은 하지 않았습니다.`);
  } else {
    reasons.push("봄이나 가을에 태어나 계절 보정은 하지 않았습니다.");
  }

  elementOrder.forEach((element) => (favor[element] = Math.max(-2, Math.min(2, favor[element]))));
  // 점수가 같으면 사주에 더 적은 기운을 앞세운다.
  const ranked = [...elementOrder].sort((a, b) => favor[b] - favor[a] || elementScore.raw[a] - elementScore.raw[b]);
  return {
    favor,
    yongshin: ranked[0],
    heeshin: favor[ranked[1]] > 0 ? ranked[1] : "뚜렷하지 않음",
    gishin: ranked[4],
    reason: reasons.join(" "),
  };
}

function levelOf(score) {
  if (score >= 0.6) return "좋음";
  if (score <= -0.6) return "주의";
  return "보통";
}

// 한 시기(대운 10년 또는 세운 1년)의 간지를 원국에 견줘 네 가지 운을 매긴다.
function judgePeriod(pillar, context) {
  const { dayMaster, elementScore, strength, usefulGods, pillars } = context;
  const parts = [
    { element: stemInfo(pillar.stem).element, weight: 0.4 },
    { element: branchInfo(pillar.branch).element, weight: 0.6 },
  ].map((part) => ({ ...part, group: groupOfElement(dayMaster.element, part.element), favor: usefulGods.favor[part.element] }));
  const sum = (score) => parts.reduce((total, part) => total + part.weight * score(part), 0);

  const labels = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };
  const clashes = Object.keys(labels).filter((key) => pillars[key] && branchClashes[pillars[key].branch] === pillar.branch);
  const unions = Object.keys(labels).filter((key) => pillars[key] && readingCombinations[pillars[key].branch] === pillar.branch);
  const shake = (clashes.includes("day") ? 0.3 : 0) + (clashes.includes("month") ? 0.2 : 0);

  const total = sum((part) => part.favor) - shake;
  const isWeak = strength.label === "신약";
  const money = 0.4 * total + sum((part) => ({ 재성: 0.7 + 0.6 * part.favor, 식상: 0.3 + 0.3 * part.favor, 비겁: isWeak ? 0.3 : -0.8 })[part.group] || 0);
  const work = 0.4 * total + sum((part) => ({ 관성: 0.6 + 0.6 * part.favor, 인성: 0.4 + 0.3 * part.favor, 식상: 0.3 * part.favor - 0.2 })[part.group] || 0);
  const body =
    0.3 * total - shake + sum((part) => {
      const percent = elementScore.percent[part.element];
      return percent >= 35 ? -1.2 : percent <= 10 ? 0.9 : 0;
    });

  const scores = { 전체운: total, 금전운: money, 직장운: work, 컨디션: body };
  const levels = Object.fromEntries(Object.entries(scores).map(([name, score]) => [name, levelOf(score)]));
  const tone = (favor) => (favor > 0 ? "good" : favor < 0 ? "bad" : "normal");
  const texts = parts
    .filter((part, index) => index === 0 || part.group !== parts[0].group)
    .map((part) => `${readingGroups[part.group].name}(${part.element})이 들어옵니다. ${readingGroups[part.group][tone(part.favor)]}`);
  if (clashes.length) texts.push(`${clashes.map((key) => labels[key]).join(", ")}의 글자와 부딪혀 이사, 이직, 관계처럼 자리가 바뀌는 일이 생기기 쉽습니다.`);
  else if (unions.length) texts.push(`${unions.map((key) => labels[key]).join(", ")}의 글자와 어울려 사람과의 인연이 부드럽게 이어집니다.`);
  return { scores, levels, text: texts.join(" "), groups: parts.map((part) => part.group), hasClash: clashes.length > 0 };
}

function joinRanges(items, format) {
  const runs = [];
  items.forEach((item) => {
    const last = runs.at(-1);
    if (last && last.at(-1).index + 1 === item.index) last.push(item);
    else runs.push([item]);
  });
  return runs.map((run) => format(run[0], run.at(-1))).join(", ");
}

function buildReading(analysis) {
  const { dayMaster, pillars, elementScore, strength, usefulGods, daewoon, sewoon } = analysis;
  const bodyNote = elementOrder.flatMap((element) => {
    const percent = elementScore.percent[element];
    return percent >= 35 ? [readingElements[element].overBody] : percent <= 10 ? [readingElements[element].lackBody] : [];
  });
  const elementNotes = elementOrder.flatMap((element) => {
    const percent = elementScore.percent[element];
    if (percent >= 35) return [readingElements[element].over];
    if (percent === 0) return [readingElements[element].lack.replace("부족합니다", "사주에 보이지 않습니다")];
    return percent <= 10 ? [readingElements[element].lack] : [];
  });

  const wealth = strength.groups.재성;
  const moneyKey = strength.label === "중화" || (wealth > 10 && wealth < 25) ? "normal" : `${strength.label === "신강" ? "strong" : "weak"}${wealth >= 25 ? "Rich" : "Poor"}`;
  const sayings = buildSayings(analysis);

  const cycles = daewoon.cycles.map((cycle, index) => ({ ...cycle, index }));
  const years = sewoon.map((year, index) => ({ ...year, index }));
  const describe = (name) => {
    const pick = (level) => ({
      ages: joinRanges(cycles.filter((cycle) => cycle.luck.levels[name] === level), (a, b) => (a.ageStart === undefined ? `${a.index + 1}~${b.index + 1}번째 대운` : `${a.ageStart}~${b.ageStart + 9}세`)),
      years: joinRanges(years.filter((year) => year.luck.levels[name] === level), (a, b) => (a === b ? `${a.year}년` : `${a.year}~${b.year}년`)),
    });
    return { good: pick("좋음"), bad: pick("주의") };
  };

  return {
    metaphor: `${readingMetaphors[dayMaster.stem][pillars.month.branch]} 같은 사주`,
    personality: readingDayMasters[dayMaster.stem],
    strengthNote: readingStrength[strength.label],
    elementNotes: elementNotes.length ? elementNotes : ["다섯 기운이 크게 넘치거나 모자라지 않고 고른 편입니다."],
    yongshinNote: `${usefulGods.yongshin} 기운이 들어올 때 잘 풀리는 사주로 봅니다. 생활에서는 ${readingElements[usefulGods.yongshin].help}이 도움이 됩니다.`,
    money: readingMoneyStyle[moneyKey],
    work: sayings.find((item) => item.id === "job-type"),
    family: sayings.filter((item) => item.id !== "job-type"),
    body: bodyNote.length ? bodyNote : ["기운이 고른 편이라 지금의 생활 리듬을 지키는 것이 가장 좋습니다."],
    timing: Object.fromEntries(["전체운", "금전운", "직장운", "컨디션"].map((name) => [name, describe(name)])),
    changeYears: joinRanges(years.filter((year) => year.luck.hasClash), (a, b) => (a === b ? `${a.year}년` : `${a.year}~${b.year}년`)),
    extremeNote: strength.extreme ? "한쪽 기운이 매우 강해 유파에 따라 좋은 기운과 나쁜 기운을 반대로 보기도 하는 사주입니다. 아래 시기 판단은 특히 가볍게 참고하세요." : "",
  };
}

function timingLine(range) {
  return [range.ages, range.years].filter(Boolean).join(" · ") || "뚜렷한 구간 없음";
}

function renderReadingSection(analysis) {
  const { reading } = analysis;
  const block = (title, body) => `<div class="reading-block"><h5>${title}</h5>${[body].flat().map((text) => `<p>${text}</p>`).join("")}</div>`;
  return `
    <div class="result-section reading-section">
      <p class="overline">한눈에 보는 풀이</p>
      <h4 class="reading-metaphor">${reading.metaphor}</h4>
      <p class="section-lead">${reading.personality}</p>
      ${reading.extremeNote ? `<p class="reading-caution">${reading.extremeNote}</p>` : ""}
      ${block("기운의 균형", reading.elementNotes)}
      ${block(`타고난 힘: ${analysis.strength.label}`, reading.strengthNote)}
      ${block("나에게 맞는 기운", reading.yongshinNote)}
      ${block("금전", reading.money)}
      ${block("일과 직장", [reading.work.text, reading.work.note].filter(Boolean))}
      ${block("컨디션", [...reading.body, "생활 습관 참고이며 건강 상태를 판단하는 내용이 아닙니다."])}
    </div>
    <div class="result-section reading-section">
      <h4>관운·가족·자리 풀이</h4>
      <p class="section-lead">상담에서 흔히 하는 말을 이 사주의 자리와 기운으로 되짚은 참고용 추정입니다.</p>
      ${reading.family.map((item) => block(item.title, [item.text, item.note].filter(Boolean))).join("")}
    </div>
    <div class="result-section">
      <h4>언제 좋은가</h4>
      <p class="section-lead">나이는 만 나이이고 10년 단위 흐름입니다. 연도는 올해부터 10년을 한 해씩 본 결과입니다.</p>
      <div class="timing-list">
        ${Object.entries(reading.timing)
          .map(
            ([name, range]) => `<div class="timing-row"><b>${name}</b><dl><dt class="luck-good">좋음</dt><dd>${timingLine(range.good)}</dd><dt class="luck-bad">주의</dt><dd>${timingLine(range.bad)}</dd></dl></div>`,
          )
          .join("")}
        ${reading.changeYears ? `<div class="timing-row"><b>변화</b><p>${reading.changeYears}에 이사, 이직, 관계 변화가 들어오기 쉽습니다.</p></div>` : ""}
      </div>
    </div>
  `;
}

function renderLuckChips(luck) {
  const tones = { 좋음: "luck-good", 보통: "luck-normal", 주의: "luck-bad" };
  return `<div class="luck-chips">${Object.entries(luck.levels).map(([name, level]) => `<span class="${tones[level]}">${name} ${level}</span>`).join("")}</div>`;
}

function levelsText(luck) {
  return Object.entries(luck.levels).map(([name, level]) => `${name} ${level}`).join(", ");
}

function buildReadingPrompt(analysis) {
  const { reading, strength } = analysis;
  return `[앱의 풀이 판단]
비유: ${reading.metaphor}
일간 강약: ${strength.label} (일간을 돕는 기운 ${strength.support}%)
기운의 균형: ${reading.elementNotes.join(" ")}
금전 성향: ${reading.money}
일 성향: ${reading.work.text}
${reading.family.map((item) => `${item.title}: ${item.text}${item.note ? ` (${item.note})` : ""}`).join("\n")}
컨디션 참고: ${reading.body.join(" ")}
${Object.entries(reading.timing).map(([name, range]) => `${name}: 좋음 ${timingLine(range.good)} / 주의 ${timingLine(range.bad)}`).join("\n")}
변화가 큰 해: ${reading.changeYears || "뚜렷한 해 없음"}${reading.extremeNote ? `\n주의: ${reading.extremeNote}` : ""}`;
}
