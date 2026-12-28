// 작명 규칙: 자원오행, 초성 오행, 모음 오행, 81수리. 근거와 한계는 docs/naming-rules.md.
// 유파마다 다르므로 한 표준처럼 합치지 않고 옵션으로 나눈다. 오락용이다.

// 강희 부수 214개의 획수. 원획은 줄여 쓴 부수(氵 등)를 본래 부수(水)로 세므로 부수 획수 + 나머지 획수다.
const radicalStrokeStarts = [1, 7, 30, 61, 95, 118, 147, 167, 176, 187, 195, 201, 205, 209, 211, 212, 214];
export const radicalStrokes = (radical) => radicalStrokeStarts.filter((start) => start <= radical).length;
const numberStrokes = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
export const originalStrokes = ({ char, radical, rest }) => numberStrokes[char] ?? radicalStrokes(radical) + rest;

// 부수가 그 오행의 물질이나 현상 그 자체인 것.
const plainRadicals = {
  목: [75, 90, 91, 97, 115, 118, 119, 140, 179, 199, 200, 202], // 木 爿 片 瓜 禾 竹 米 艸 韭 麥 麻 黍
  화: [72, 86, 155], // 日 火 赤
  토: [32, 46, 102, 163, 166, 170], // 土 山 田 邑 里 阜
  금: [167], // 金
  수: [15, 47, 85, 173, 195], // 冫 川 水 雨 魚
};
// 작명에서 흔히 그 오행으로 보지만 자료나 유파에 따라 다른 것.
const customRadicals = {
  목: [100, 120, 174], // 生 糸 靑
  화: [61, 187], // 心 馬
  토: [27, 93, 123, 150, 201], // 厂 牛 羊 谷 黃
  금: [18, 62, 69, 96, 106, 110, 112, 154], // 刀 戈 斤 玉 白 矛 石 貝
  수: [39, 74, 203], // 子 月 黑
};
const invert = (map) => new Map(Object.entries(map).flatMap(([element, list]) => list.map((radical) => [radical, element])));
const plainByRadical = invert(plainRadicals);
const customByRadical = invert(customRadicals);

const meaningPatterns = {
  목: /^(나무|숲|풀|꽃|잎|싹|봄|벼|씨|대|쑥|차)$|나무|수풀|꽃|뿌리|가지$|열매|난초|국화|버들|곡식|동녘|푸를|향초|연꽃|줄기|기둥|잎$|싹/,
  화: /^(불|빛|해|볕|낮|덥)$|불꽃|불빛|빛날|햇|밝|따뜻|더울|태양|비칠|비출|여름|붉|등불|해돋|남녘|아침|타오/,
  토: /^(흙|땅|산|뫼|밭|담|터|들|재|둑|언덕|고을|마을)$|언덕|봉우리|메$|북돋|고개|바위|흙|산이름|두둑|산 높/,
  금: /^(쇠|금|은|옥|칼|돌|종)$|구슬|보배|옥돌|옥 ?이름|옥 ?빛|옥 ?소리|서옥|패옥|홀$|가을|서녘|주석|쇠북|거울|구리|강철|쇳/,
  수: /^(물|강|내|못|샘|비|눈|바다)$|바다|이슬|젖을|흐를|맑을|깊을|호수|물 ?가|물 ?결|물 ?이름|얼음|윤택|적실|은하|겨울|북녘|헤엄|안개|서리|물 ?맑|큰물|시내/,
};

// 뜻이 둘인 낱말(눈: 雪/目, 돌: 石/돌다). 부수를 뒷받침할 때만 쓰고 이것만으로 오행을 정하지 않는다.
const ambiguousWords = new Set(["돌", "눈", "들", "대", "풀", "못", "종", "재", "터", "차", "해", "은", "내", "씨", "밤낮"]);

const memo = new Map();
// 자원오행. kind: both(부수와 뜻), radical(부수), custom(유파에 따라 다른 부수), meaning(뜻), mixed(부수와 뜻이 다름)
export function hanjaElement(entry) {
  if (memo.has(entry.char)) return memo.get(entry.char);
  const meanings = Object.keys(meaningPatterns).filter((element) => entry.words.some((word) => meaningPatterns[element].test(word)));
  const sure = meanings.filter((element) => entry.words.some((word) => !ambiguousWords.has(word) && meaningPatterns[element].test(word)));
  const plain = plainByRadical.get(entry.radical);
  const element = plain || customByRadical.get(entry.radical);
  let result = { element: null, kind: "none" };
  if (element && sure.length && !meanings.includes(element)) result = { element, kind: "mixed", other: meanings };
  else if (element && meanings.includes(element)) result = { element, kind: "both" };
  else if (element) result = { element, kind: plain ? "radical" : "custom" };
  else if (sure.length === 1) result = { element: sure[0], kind: "meaning" };
  memo.set(entry.char, result);
  return result;
}

const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const vowels = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const sharedInitials = { ㄱ: "목", ㄲ: "목", ㅋ: "목", ㄴ: "화", ㄷ: "화", ㄸ: "화", ㄹ: "화", ㅌ: "화", ㅅ: "금", ㅆ: "금", ㅈ: "금", ㅉ: "금", ㅊ: "금" };
export const initialBases = {
  haerye: { label: "훈민정음 해례본", map: { ...sharedInitials, ㅁ: "토", ㅂ: "토", ㅃ: "토", ㅍ: "토", ㅇ: "수", ㅎ: "수" } },
  unhae: { label: "작명소 방식(훈민정음운해)", map: { ...sharedInitials, ㅁ: "수", ㅂ: "수", ㅃ: "수", ㅍ: "수", ㅇ: "토", ㅎ: "토" } },
};
// 해례본 제자해: ㅗㅠ 水, ㅏㅕ 木, ㅜㅛ 火, ㅓㅑ 金, ㅡ 土, ㅣ는 정해진 자리가 없다. ㅣ가 붙은 글자는 앞 모음으로 본다.
const vowelElements = { ㅏ: "목", ㅐ: "목", ㅑ: "금", ㅒ: "금", ㅓ: "금", ㅔ: "금", ㅕ: "목", ㅖ: "목", ㅗ: "수", ㅚ: "수", ㅛ: "화", ㅜ: "화", ㅟ: "화", ㅠ: "수", ㅡ: "토", ㅢ: "토", ㅘ: "수", ㅙ: "수", ㅝ: "화", ㅞ: "화" };

export function sound(syllable, basis) {
  const code = syllable.charCodeAt(0) - 0xac00;
  const initial = initials[Math.floor(code / 588)];
  const vowel = vowels[Math.floor((code % 588) / 28)];
  return { initial, vowel, initialElement: initialBases[basis].map[initial], vowelElement: vowelElements[vowel] ?? null };
}

// 용신에 맞는 초성(good), 해롭지 않은 초성(okay), 피할 초성(avoid)
export function gradeInitials(need, basis) {
  const groups = { good: [], okay: [], avoid: [] };
  for (const letter of "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ") {
    const element = initialBases[basis].map[letter];
    groups[need.targets.includes(element) ? "good" : need.avoid.includes(element) ? "avoid" : "okay"].push({ letter, element });
  }
  return groups;
}

// 81수리에서 좋다고 보는 수. 유파마다 조금 다르며, 불교신문 2020-09 우학스님 글에 실린 목록을 쓴다.
const goodNumbers = new Set([1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 38, 39, 41, 45, 47, 48, 52, 58, 61, 63, 65, 67, 68, 73, 75, 81]);
export function strokeGrades(surnameStrokes, first, second) {
  return [
    ["원격", first + second],
    ["형격", surnameStrokes + first],
    ["이격", surnameStrokes + second],
    ["정격", surnameStrokes + first + second],
  ].map(([name, value]) => ({ name, value, good: goodNumbers.has(value > 81 ? value - 80 : value) }));
}
