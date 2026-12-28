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
      balance: { basis: "힘의 균형(억부)", choices: readBalanceGods(dayMaster, elements, strength) },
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

// 대운, 세운, 일진처럼 밖에서 들어오는 기둥이 원국에 무엇인지. 좋고 나쁨은 매기지 않고 들어온 십성과 충, 육합만 적는다.
function readPeriod(pillar, dayMaster, pillars, gods) {
  const seats = { year: "연지", month: "월지", day: "일지", hour: "시지" };
  const seatsWith = (map) => Object.keys(seats).filter((seat) => pillars[seat] && map[pillars[seat].branch] === pillar.branch).map((seat) => seats[seat]);
  const letters = [["천간", stemInfo(pillar.stem)], ["지지", stemInfo(branchInfo(pillar.branch).hidden[0])]].map(([place, stem]) => {
    const tenGod = getTenGod(dayMaster, stem);
    return { place, element: stem.element, tenGod, group: readingTenGodGroups[tenGod], bases: godBases(gods, stem.element) };
  });
  return { letters, clashes: seatsWith(branchClashes), unions: seatsWith(readingCombinations) };
}

const feedsElement = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const controlsElement = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };

// 이름, 오늘의 운세처럼 용신을 놓고 견줄 때 쓴다. 기준마다 먼저 꼽은 오행을 모두 용신으로 두고,
// 전통 정의대로 용신을 낳는 것을 희신, 이기는 것을 기신으로 본다. 두 용신 사이에서 엇갈리는 오행은 기신에서 뺀다.
function readNeeds(gods) {
  const targets = elementOrder.filter((element) => gods.climate.first.element === element || gods.balance.choices.some((item) => item.element === element));
  const next = gods.climate.next.map(({ element }) => element);
  const helpful = elementOrder.filter((element) => !targets.includes(element) && (next.includes(element) || targets.includes(feedsElement[element])));
  const avoid = elementOrder.filter((element) => !targets.includes(element) && !helpful.includes(element) && targets.includes(controlsElement[element]));
  return { targets, helpful, avoid };
}

function roleOfElement({ targets, helpful, avoid }, element) {
  return targets.includes(element) ? "용신" : helpful.includes(element) ? "희신" : avoid.includes(element) ? "기신" : "";
}
