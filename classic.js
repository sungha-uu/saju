// 고전에서 방법을 밝힐 수 있는 사주 계산. 점수와 비율을 쓰지 않는다. 출처는 docs/calculation-basis.md.

// 『궁통보감』이 일간과 태어난 달마다 먼저 쓰라고 한 천간. [먼저 쓰는 글자, 다음 글자, 원문의 해당 구절]
// 원문에 순서가 뚜렷하지 않은 달은 그 달에 함께 든 글자를 적힌 차례로 둔다.
const climateGods = {
  갑: {
    인: ["병", "계", "初春尚有餘寒 得丙癸逢 富貴雙全"], 묘: ["경", "", "庚金得所 名陽刃駕殺"], 진: ["경", "임", "先取庚金 次用壬水"],
    사: ["계", "정", "先癸後丁"], 오: ["계", "정경", "先癸後丁 庚金次之"], 미: ["정", "경", "先丁後庚 無癸亦可"],
    신: ["정", "경", "丁火為尊 庚金次之"], 유: ["정", "병경", "丁火為先 次用丙火 庚金再次"], 술: ["정", "임계", "獨愛丁火 壬癸滋扶"],
    해: ["경", "정병", "以庚為君 以丁為佐 丙火次之"], 자: ["정", "경병", "丁先庚後 丙火佐之"], 축: ["경", "정", "先用庚劈甲 方引丁火"],
  },
  을: {
    인: ["병", "계", "丙火為先 癸水次之"], 묘: ["병", "계", "以丙為君 癸為臣"], 진: ["계", "병", "先癸後丙"],
    사: ["계", "", "耑取癸水為尊"], 오: ["계", "병", "上半月 仍用癸水 下半月 丙癸齊用"], 미: ["계", "병", "耑用癸水 柱多金水 丙火為尊"],
    신: ["기", "", "七月喜己土為用"], 유: ["병", "계", "宜用丙 癸水次之"], 술: ["계", "", "必賴癸水滋養"],
    해: ["병", "무", "丙為尊 或壬多 用戊土"], 자: ["병", "", "耑用丙火"], 축: ["병", "", "耑以丙火為用"],
  },
  병: {
    인: ["임", "경", "取壬為尊 庚金佐之"], 묘: ["임", "기", "耑用壬水 無壬 己土姑用"], 진: ["임", "갑", "取甲為輔 壬不可離"],
    사: ["임", "", "宜專用壬水"], 오: ["임", "", "五月亦耑用壬"], 미: ["임", "경", "壬水為用 取庚輔佐"],
    신: ["임", "", "仍用壬水 輔映光輝"], 유: ["임", "계", "仍用壬水輔映 癸亦可用"], 술: ["갑", "임", "先用甲木 次取壬水"],
    해: ["갑", "무경임", "得見甲戊庚出干 火旺用壬"], 자: ["임", "무", "壬水為最 戊土佐之"], 축: ["임", "갑", "喜壬為用 土多不可少甲"],
  },
  정: {
    인: ["경", "갑", "姑用庚金 丁不離甲"], 묘: ["경", "갑", "先庚後甲"], 진: ["갑", "경", "先用甲木引丁制土 次看庚金"],
    사: ["갑", "경", "取甲引丁 必用庚劈甲"], 오: ["임", "경", "遇年透隔位之壬 忠而且厚 甲多又取庚"], 미: ["갑", "임", "專取甲木 壬水次之"],
    신: ["갑", "병경", "七月甲丙 申中有庚"], 유: ["갑", "병경", "八月甲丙庚皆用"], 술: ["갑", "경", "九月耑用甲庚"],
    해: ["갑", "경", "三冬丁火 甲木為尊 庚金佐之"], 자: ["갑", "경", "三冬丁火 甲木為尊 庚金佐之"], 축: ["갑", "경", "三冬丁火 甲木為尊 庚金佐之"],
  },
  무: {
    인: ["병", "갑계", "先丙後甲 癸又次之"], 묘: ["병", "갑계", "先丙後甲 癸又次之"], 진: ["갑", "병계", "先甲後丙 癸又次之"],
    사: ["갑", "병계", "先用甲疏劈 次取丙癸為佐"], 오: ["임", "갑", "先看壬水 次取甲木"], 미: ["계", "병갑", "先看癸水 次用丙火甲木"],
    신: ["병", "계갑", "先丙後癸 甲木次之"], 유: ["병", "계", "先丙後癸 不必木疏"], 술: ["갑", "계", "先看甲木 次取癸水"],
    해: ["갑", "병", "先用甲木 次取丙火"], 자: ["병", "갑", "丙火為專 甲木為佐"], 축: ["병", "갑", "丙火為專 甲木為佐"],
  },
  기: {
    인: ["병", "무", "丙為尊 須戊作堤"], 묘: ["갑", "계", "先取甲木疏之 次取癸水潤之"], 진: ["병", "계갑", "先丙後癸 隨用甲疏"],
    사: ["계", "병", "取癸為要 次用丙火"], 오: ["계", "병", "取癸為要 次用丙火"], 미: ["계", "병", "取癸為要 次用丙火"],
    신: ["계", "병신", "三秋己土 先癸後丙 取辛輔癸"], 유: ["계", "병신", "三秋己土 先癸後丙 取辛輔癸"], 술: ["계", "병신", "三秋己土 先癸後丙 取辛輔癸"],
    해: ["병", "갑", "取丙為尊 甲木參酌"], 자: ["병", "갑", "取丙為尊 甲木參酌"], 축: ["병", "갑", "取丙為尊 甲木參酌"],
  },
  경: {
    인: ["병", "갑정", "丙甲為上 丁火次之"], 묘: ["정", "갑", "專用丁火 借甲引丁"], 진: ["갑", "정", "先甲後丁"],
    사: ["임", "무병", "須用壬丙戊 次取戊土 丙火佐之"], 오: ["임", "계", "專用壬水 癸又次之"], 미: ["정", "갑", "先用丁火 次取甲木"],
    신: ["정", "갑", "專用丁火煆煉 次取甲木引丁"], 유: ["정", "갑병", "用丁用甲 丙不可少"], 술: ["갑", "임", "先用甲疏 後用壬洗"],
    해: ["정", "병", "非丁莫造 非丙不暖"], 자: ["정", "갑병", "仍取丁甲 次取丙火照暖"], 축: ["병", "정갑", "先取丙火解凍 次取丁火煉金 甲亦不可少"],
  },
  신: {
    인: ["기", "임", "先己後壬"], 묘: ["임", "", "壬水為尊"], 진: ["임", "갑", "先壬後甲"],
    사: ["임", "", "喜壬水之洗淘"], 오: ["임", "기계", "壬癸己三者皆用"], 미: ["임", "경", "先用壬水 取庚佐之"],
    신: ["임", "갑무", "壬水為尊 甲戊酌用"], 유: ["임", "", "專用壬水淘洗"], 술: ["임", "갑", "先壬後甲"],
    해: ["임", "병", "先壬後丙"], 자: ["병", "임", "先丙後壬"], 축: ["병", "임무기", "丙先壬後 戊己次之"],
  },
  임: {
    인: ["경", "병", "專用庚金 以丙為佐"], 묘: ["무", "신경", "先戊後辛 庚金次之"], 진: ["갑", "경", "先用甲疏季土 次取庚金"],
    사: ["임", "신경", "專取壬水比肩為助 次取辛金發源 庚金為佐"], 오: ["계", "경", "取癸為用 取庚為佐"], 미: ["신", "갑계", "先辛後甲 次取癸水"],
    신: ["무", "정", "專用戊土 次取丁火"], 유: ["갑", "경", "專用甲木 庚金次之"], 술: ["갑", "병", "專用甲木 次用丙火"],
    해: ["무", "병경", "專用戊丙 次取庚金"], 자: ["무", "병", "先取戊土 次用丙火"], 축: ["병", "갑", "專用丙火 甲木佐之"],
  },
  계: {
    인: ["신", "경병", "辛金為主 庚金次之 丙亦不可少"], 묘: ["경", "신", "專以庚金為用 辛金次之"], 진: ["병", "신갑", "專用丙火 尚宜辛甲佐之"],
    사: ["신", "경", "喜辛金為用 無辛用庚"], 오: ["경", "신임", "庚辛壬參酌並用"], 미: ["경", "신", "專用庚辛"],
    신: ["정", "", "必取丁火為用"], 유: ["신", "병", "取辛金為用 丙火佐之"], 술: ["신", "갑", "專用辛金發水之源 辛甲並用"],
    해: ["경", "신", "宜用庚辛為妙"], 자: ["병", "신", "專用丙火解凍 又要辛金滋扶"], 축: ["병", "", "宜丙火解凍"],
  },
};

const classicSeats = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };

function classicLetters(pillars) {
  return Object.keys(classicSeats)
    .filter((seat) => pillars[seat])
    .flatMap((seat) => {
      const { stem, branch } = pillars[seat];
      return [
        { seat, place: "천간", letter: stem, element: stemInfo(stem).element },
        { seat, place: "지지", letter: branch, element: branchInfo(branch).element },
      ];
    });
}

// 겉에 드러난 글자는 개수로 세고, 지지 속(지장간)에만 있는 오행은 0개로 두되 어디에 있는지 적는다.
function countElements(pillars) {
  const letters = classicLetters(pillars);
  return elementOrder.map((element) => {
    const visible = letters.filter((item) => item.element === element);
    const hidden = Object.keys(classicSeats)
      .filter((seat) => pillars[seat])
      .flatMap((seat) => branchInfo(pillars[seat].branch).hidden.filter((stem) => stemInfo(stem).element === element).map((stem) => ({ seat, branch: pillars[seat].branch, stem })));
    return { element, count: visible.length, onlyHidden: !visible.length && hidden.length > 0, letters: visible, hidden };
  });
}

// 『자평진전』처럼 태어난 달(월령)을 무겁게 보고, 돕는 글자(세력)와 뿌리를 함께 본다. 고전에는 몇 점부터 강하다는 숫자가 없다.
// 월령과 세력이 같은 쪽일 때만 강약을 말하고, 어긋나면 단정하지 않는다. 뿌리는 판정에 넣지 않고 사실로만 보여 준다.
function readStrength(dayMaster, pillars) {
  const helps = (element) => ["비겁", "인성"].includes(groupOfElement(dayMaster.element, element));
  const inSeason = helps(branchInfo(pillars.month.branch).element);
  const roots = Object.keys(classicSeats).filter((seat) => pillars[seat] && branchInfo(pillars[seat].branch).hidden.some((stem) => stemInfo(stem).element === dayMaster.element));
  const others = classicLetters(pillars).filter(({ seat, place }) => !(seat === "day" && place === "천간"));
  const helpers = others.filter(({ element }) => helps(element)).length;
  const hasMajority = helpers * 2 > others.length;
  const label = inSeason !== hasMajority ? "단정하기 어려움" : inSeason ? "강한 편" : "약한 편";
  return { label, inSeason, roots: roots.map((seat) => ({ seat, branch: pillars[seat].branch })), helpers, total: others.length };
}

// 억부: 강하면 덜고 약하면 돕는다. 가장 많은 쪽을 보고 고르며, 글자 수가 같으면 모두 보여 준다. 강약이 갈리면 정하지 않는다.
function readBalanceGods(dayMaster, elements, strength) {
  if (strength.label === "단정하기 어려움") return [];
  const own = groupOfElement(dayMaster.element, dayMaster.element);
  const groups = (strength.label === "강한 편" ? ["비겁", "인성"] : ["식상", "재성", "관성"]).map((group) => {
    const element = elementOfGroup(dayMaster.element, group);
    return { group, element, count: elements.find((item) => item.element === element).count - (group === own ? 1 : 0) };
  });
  const most = Math.max(...groups.map(({ count }) => count));
  const targets = new Map();
  groups.filter(({ count }) => count === most).forEach(({ group, element }) => {
    const target = { 비겁: "관성", 인성: "재성", 식상: "인성", 재성: "비겁", 관성: "인성" }[group];
    const choice = targets.get(target) || { element: elementOfGroup(dayMaster.element, target), group: target, because: [] };
    choice.because.push(element);
    targets.set(target, choice);
  });
  return [...targets.values()];
}

function readClassic(dayMaster, pillars) {
  const elements = countElements(pillars);
  const strength = readStrength(dayMaster, pillars);
  const [first, next, quote] = climateGods[dayMaster.stem][pillars.month.branch];
  const withElement = (stem) => ({ stem, element: stemInfo(stem).element });
  return {
    elements,
    strength,
    gods: {
      climate: { basis: "계절(조후)", book: "궁통보감", first: withElement(first), next: [...next].map(withElement), quote },
      balance: {
        basis: "힘의 균형(억부)",
        strength: strength.label,
        helpers: ["비겁", "인성"].map((group) => elementOfGroup(dayMaster.element, group)),
        choices: readBalanceGods(dayMaster, elements, strength),
      },
    },
  };
}

// 어떤 오행이 어느 기준에서 용신으로 꼽히는지 적는다. 기준이 다르면 하나로 합치지 않는다.
function godBases(gods, element) {
  return [
    gods.climate.first.element === element && "조후에서 먼저",
    gods.climate.first.element !== element && gods.climate.next.some((item) => item.element === element) && "조후에서 다음",
    gods.balance.choices.some((item) => item.element === element) && "억부",
  ].filter(Boolean);
}

// 대운, 세운, 일진처럼 밖에서 들어오는 기둥이 원국에 무엇인지. 들어온 십성, 반갑고 부담스러운 까닭, 충과 육합을 적는다.
function readPeriod(pillar, dayMaster, pillars, gods) {
  const seats = { year: "연지", month: "월지", day: "일지", hour: "시지" };
  const seatsWith = (map) => Object.keys(seats).filter((seat) => pillars[seat] && map[pillars[seat].branch] === pillar.branch).map((seat) => seats[seat]);
  const letters = [["천간", stemInfo(pillar.stem)], ["지지", stemInfo(branchInfo(pillar.branch).hidden[0])]].map(([place, stem]) => {
    const tenGod = getTenGod(dayMaster, stem);
    return { place, element: stem.element, tenGod, group: readingTenGodGroups[tenGod], bases: godBases(gods, stem.element), ...judgeElement(gods, stem.element) };
  });
  return { letters, clashes: seatsWith(branchClashes), unions: seatsWith(readingCombinations) };
}

const feedsElement = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const controlsElement = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };

const elementNature = { 목: "나무", 화: "불", 토: "흙", 금: "쇠", 수: "물" };

// 까닭은 [이어 말할 때의 줄기, 끝맺는 말]로 적는다. 예: "불을 누르" + "고", "불을 누릅니다"
const view = (value, lead, [stem, end]) => ({ value, link: `${lead} ${stem}`, why: `${lead} ${end}` });
const noView = { value: 0 };

// 계절 기준(조후): 책이 꼽은 글자와 그것을 낳는 오행은 반갑고, 그것을 이기는 오행(기신)과 기신을 낳는 오행(구신)은 부담이다.
function judgeByClimate({ climate }, element) {
  const { element: first } = climate.first;
  const needed = `계절로 보면 필요한 ${withParticle(elementNature[first], "을", "를")}`;
  if (element === first) return view(1, "계절로 보면 가장 필요한", ["기운이", "기운입니다"]);
  if (climate.next.some((item) => item.element === element)) return view(1, "계절로 보면 두 번째로 필요한", ["기운이", "기운입니다"]);
  if (feedsElement[element] === first) return view(1, needed, ["살려 주", "살려 줍니다"]);
  if (controlsElement[element] === first) return view(-1, needed, ["누르", "누릅니다"]);
  if (controlsElement[feedsElement[element]] === first) return view(-1, `${needed} 누르는 쪽을`, ["키우", "키웁니다"]);
  return noView;
}

// 힘의 균형 기준(억부). 『천리명고』 「선운악운의 분석」을 따른다. 약하면 비겁과 인성이, 강하면 식상과 재성이 반갑다.
// 관성은 무엇이 많아서 강하고 약한지에 따라 다르다. 인성이 많아 강하면 관성이 인성을 키워 부담이고, 식상이 많아 약하면 관성이 인성을 살려 반갑다.
function judgeByBalance({ balance }, element) {
  const [peer, seal] = balance.helpers;
  if (!balance.choices.length) return noView;
  const isStrong = balance.strength === "강한 편", helps = balance.helpers.includes(element);
  if (helps) return isStrong ? view(-1, "이미 넉넉한 힘을 더", ["보태", "보탭니다"]) : view(1, "모자란 힘을", ["보태 주", "보태 줍니다"]);
  const relieves = view(1, "넉넉한 힘을 알맞게", ["덜어 주", "덜어 줍니다"]), drains = view(-1, "모자란 힘을 더", ["쓰게 하", "쓰게 합니다"]);
  if (controlsElement[element] !== peer) return isStrong ? relieves : drains;
  const sealName = withParticle(elementNature[seal], "을", "를");
  const views = balance.choices.flatMap(({ because }) => because).map((heavy) => {
    if (isStrong) return heavy === seal ? view(-1, `이미 많은 ${sealName} 더`, ["키우", "키웁니다"]) : relieves;
    return feedsElement[peer] === heavy ? view(1, `힘을 보태 주는 ${sealName}`, ["살려 주", "살려 줍니다"]) : drains;
  });
  // 많은 쪽이 둘이고 책의 답이 서로 다르면 어느 쪽으로도 정하지 않는다.
  return views.every(({ value }) => value === views[0].value) ? views[0] : { value: 0, parts: views };
}

// 들어오는 오행이 반가운지. 『천리명고』처럼 힘의 균형으로 정하고, 계절은 『자평진전』의 "配氣候而互參之"대로 곁들여 말한다.
// 강약을 단정하기 어려우면 힘으로 정할 수 없으므로 계절(조후)로 정한다. 두 기준을 더하지 않는다.
function judgeElement(gods, element) {
  const climate = judgeByClimate(gods, element);
  const isWeighed = gods.balance.choices.length > 0;
  const main = isWeighed ? judgeByBalance(gods, element) : climate;
  const parts = main.parts ?? (main.value ? [main] : []);
  const verdict = main.value > 0 ? "반가움" : main.value < 0 ? "부담" : parts.length ? "엇갈림" : "무난";
  return {
    value: main.value, verdict,
    whys: parts.map(({ value: sign, link, why }) => ({ good: sign > 0, link, why })),
    season: isWeighed && climate.value ? { good: climate.value > 0, why: climate.why } : null,
  };
}

const flowLabels = { 1: "좋음", 0: "보통", "-1": "나쁨" };
// 판정의 이름에 어느 쪽이 더 센지를 붙인다. AI 자료에 쓴다.
const flowWord = ({ label, tilt }) => `${label}${tilt ? `(${tilt > 0 ? "좋은" : "나쁜"} 쪽이 더 셈)` : ""}`;
const flowRule = "들어오는 두 글자(천간과 지지)를 하나씩 봅니다. 둘 다 반가운 기운이면 좋음, 둘 다 부담스러운 기운이면 나쁨, 하나씩이면 보통입니다. 타고난 힘이 약하면 보태 주는 기운이, 넉넉하면 덜어 주는 기운이 반갑습니다. 힘을 단정하기 어려우면 태어난 계절에 필요한 기운으로 봅니다. 『명리약언』과 『천리명고』의 방법입니다.";
const groupMatters = { 비겁: "나와 형제, 동료의 일", 식상: "재주와 표현, 새로 벌이는 일", 재성: "돈과 살림의 일", 관성: "직장과 책임의 일", 인성: "배움과 문서, 도움받는 일" };
const seatMatters = { 연지: "집안과 어른의 자리", 월지: "일하는 자리", 일지: "사는 곳과 배우자의 자리", 시지: "자녀와 앞날의 자리" };

// 왜 그 단계인지 한 문장으로 말한다. 글자마다의 까닭은 그다음 줄에 이어진다.
function flowSummary(verdicts, label, tilt) {
  const [one, two] = [...verdicts].sort((a, b) => ["반가움", "부담", "엇갈림", "무난"].indexOf(a) - ["반가움", "부담", "엇갈림", "무난"].indexOf(b));
  const single = { 반가움: "반가운 기운", 부담: "부담스러운 기운", 엇갈림: "반가운 면과 부담스러운 면이 반씩인 기운", 무난: "크게 돕지도 부담되지도 않는 기운" };
  const why = one === two ? `두 글자가 모두 ${single[one]}이라` : `한 글자는 ${single[one]}, 다른 글자는 ${single[two]}이라`;
  return `${why}${one === "반가움" && two === "부담" && !tilt ? " 서로 비겨" : ""} ${label}입니다.${tilt ? ` 다만 ${tilt > 0 ? "반가운 쪽이 부담스러운 쪽을 눌러 좋은 쪽이" : "부담스러운 쪽이 반가운 쪽을 눌러 나쁜 쪽이"} 더 셉니다.` : ""}`;
}

// 대운과 세운의 흐름. level은 1, 0, -1이며 충과 육합은 단계에 넣지 않고 까닭에만 적는다.
function readFlow(pillar, dayMaster, pillars, gods) {
  const { letters, clashes, unions } = readPeriod(pillar, dayMaster, pillars, gods);
  const level = Math.sign(letters.reduce((sum, { value }) => sum + value, 0));
  const label = flowLabels[level];
  const [upper, lower] = letters;
  // 반가움과 부담이 하나씩이면 보통이되, 『명리약언』의 "上克下者，上之力勝于下，下克上者，下之力勝于上"대로 누르는 쪽이 더 세다.
  const winner = controlsElement[upper.element] === lower.element ? upper : controlsElement[lower.element] === upper.element ? lower : null;
  const tilt = level === 0 && winner && upper.value * lower.value < 0 ? winner.value : 0;
  const reasonOf = (chars, { element, group, verdict, whys, season }) => {
    const head = { 반가움: "반가운", 부담: "부담스러운", 엇갈림: "반가운 면과 부담스러운 면이 함께 있는", 무난: "크게 돕지도 부담되지도 않는" }[verdict];
    const [one, two] = [...whys].sort((a, b) => b.good - a.good);
    const because = two ? `${one.link}${verdict === "엇갈림" ? "지만" : "고"}, ${two.why}.` : one ? `${one.why}.` : "";
    const seasonal = season && `${verdict !== "엇갈림" && season.good === whys[0].good ? "" : "다만 "}${season.why}.`;
    const last = chars.at(-1);
    const name = `${chars.length > 1 ? `${withParticle(chars[0], "과", "와")} ` : ""}${last}(${element})${withParticle(last, "은", "는").slice(1)}`;
    return [`${name} ${chars.length > 1 ? "둘 다 " : ""}${head} ${elementNature[element]} 기운입니다.`, because, seasonal, `${withParticle(groupMatters[group], "이", "가")} 들어옵니다.`].filter(Boolean).join(" ");
  };
  // 두 글자의 오행이 같으면 까닭도 같으므로 한 줄로 묶는다.
  const letterReasons = upper.element === lower.element ? [reasonOf([pillar.stem, pillar.branch], upper)] : [reasonOf([pillar.stem], upper), reasonOf([pillar.branch], lower)];
  const seatList = (seats) => seats.map((seat) => `${seatMatters[seat]}(${seat})`).join(", ");
  return {
    level,
    label,
    tilt,
    reasons: [
      flowSummary(letters.map(({ verdict }) => verdict), label, tilt),
      ...letterReasons,
      clashes.length && `${seatList(clashes)}와 부딪혀(충) 그 자리가 움직이기 쉽습니다. 움직인다는 뜻이지 나쁘다는 뜻은 아닙니다.`,
      unions.length && `${seatList(unions)}와 어울려(육합) 그 자리의 사람과 일이 잘 붙습니다.`,
    ].filter(Boolean),
  };
}

// 이름, 오늘의 운세처럼 용신을 놓고 견줄 때 쓴다. 기준마다 먼저 꼽은 오행을 모두 용신으로 두고,
// 나머지 가운데 반가운 오행을 희신, 부담스러운 오행을 기신으로 본다. 대운과 세운의 판정과 같은 기준이다.
function readNeeds(gods) {
  const targets = elementOrder.filter((element) => gods.climate.first.element === element || gods.balance.choices.some((item) => item.element === element));
  const others = elementOrder.filter((element) => !targets.includes(element));
  return { targets, helpful: others.filter((element) => judgeElement(gods, element).value > 0), avoid: others.filter((element) => judgeElement(gods, element).value < 0) };
}

// 용신 가운데 판정이 반가운 오행. 취미와 행운의 색, 숫자처럼 권하는 말은 여기서만 고른다. 어느 사주든 하나는 있다.
function welcomeTargets({ targets }, gods) {
  return targets.filter((element) => judgeElement(gods, element).value > 0);
}

// 이름으로 채울 오행. 대운, 세운과 같은 기준으로 반가운 용신만 채우고, 계절에는 필요해도 이 사람에게 부담인 용신은 피할 쪽으로 옮긴다.
function readNameNeeds(needs, gods) {
  const targets = welcomeTargets(needs, gods);
  const burdens = needs.targets.filter((element) => judgeElement(gods, element).value < 0);
  return { targets, helpful: needs.helpful, avoid: [...needs.avoid, ...burdens], burdens };
}

const nameNeedsText = ({ targets, burdens }) => `이름으로 채울 기운은 ${targets.join(", ")}입니다.${burdens.length ? ` ${withParticle(burdens.join(", "), "은", "는")} 계절에는 필요하지만 이 사람에게는 부담이라 이름으로 채우지 않습니다.` : ""}`;

function roleOfElement({ targets, helpful, avoid }, element) {
  return targets.includes(element) ? "용신" : helpful.includes(element) ? "희신" : avoid.includes(element) ? "기신" : "";
}
