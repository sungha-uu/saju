// 이름 추천: 사주의 용신을 이름 글자의 한자와 소리로 채운다. 기준은 docs/naming-rules.md.
import { hanjaElement, initialBases, originalStrokes, sound, strokeGrades } from "./rules.js";
import { favoriteHanja, moreSounds, nameSounds, surnames, unfitMeaning } from "./pool.js";

const feeds = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const controls = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };
export const defaultOptions = { initial: false, vowel: false, strokes: false, basis: "unhae", rare: false };

export function loadHanja(rows) {
  const entries = rows.map(([char, readings, words, radical, rest, common]) => {
    const entry = { char, readings, words, radical, rest, common: Boolean(common) };
    return { ...entry, strokes: originalStrokes(entry), ...hanjaElement(entry) };
  });
  const byReading = new Map();
  entries.forEach((entry) => entry.readings.forEach((reading) => byReading.set(reading, [...(byReading.get(reading) || []), entry])));
  return { entries, byReading, byChar: new Map(entries.map((entry) => [entry.char, entry])) };
}

// 성을 읽는 음은 인명용 음과 다를 수 있어(金: 금/김, 沈: 침/심) 글자만 찾는다.
export function surnameChoices(hanja, surname) {
  const known = surnames[surname];
  if (known) return (surname.length === 2 ? [known] : [...known]).map((text) => describeSurname(hanja, surname, text)).filter(Boolean);
  return surname.length === 1 ? (hanja.byReading.get(surname) || []).filter((entry) => entry.common).map((entry) => describeSurname(hanja, surname, entry.char)) : [];
}

function describeSurname(hanja, surname, text) {
  const entries = [...text].map((char) => hanja.byChar.get(char));
  if (entries.length !== surname.length || entries.some((entry) => !entry)) return null;
  return { hangul: surname, hanja: text, strokes: entries.reduce((sum, entry) => sum + entry.strokes, 0) };
}

export const findSurname = (hanja, surname, text) => (text ? describeSurname(hanja, surname, text) : surnameChoices(hanja, surname)[0]) || null;

// 한 글자의 한자와 소리가 용신에 맞는지. 맞다, 아니다만 가리고 점수는 매기지 않는다.
function judgeSyllable(syllable, entry, need, options) {
  const { targets, helpful, avoid } = need;
  const voice = sound(syllable, options.basis);
  const isTarget = targets.includes(entry.element) && entry.kind !== "mixed";
  const initialFits = targets.includes(voice.initialElement);
  return {
    syllable, entry, voice, isTarget, initialFits,
    vowelFits: targets.includes(voice.vowelElement) || targets.includes(feeds[voice.vowelElement]),
    harmful: avoid.includes(entry.element),
    helpful: helpful.includes(entry.element) && entry.kind !== "mixed",
    double: isTarget && initialFits,
    initialHarmful: avoid.includes(voice.initialElement),
    vowelHarmful: avoid.includes(voice.vowelElement),
  };
}

// 이름의 조건. 모두 맞다, 아니다로 갈리고 점수는 맞은 수 ÷ 전체 수 × 100이다. 근거는 docs/naming-rules.md.
function checkConditions(pair, surname, need, options) {
  const chars = (parts) => parts.map(({ entry }) => entry.char).join(", ");
  const target = pair.filter((part) => part.isTarget), initial = pair.filter((part) => part.initialFits);
  const names = need.targets.join(", ");
  const flow = soundFlow(surname, pair, options);
  const strokes = pair.length === 2 ? strokeGrades(surname.strokes, pair[0].entry.strokes, pair[1].entry.strokes) : [];
  const badStrokes = strokes.filter(({ good }) => !good).map(({ name, value }) => `${name} ${value}획`);
  return [
    { id: "hanja", label: "한자의 오행이 용신", met: target.length > 0, detail: target.length ? `${chars(target)}의 오행이 용신(${names})입니다.` : `용신(${names})의 한자가 없습니다.` },
    { id: "initial", label: "초성의 오행이 용신", met: initial.length > 0, detail: initial.length ? `초성 ${[...new Set(initial.map(({ voice }) => voice.initial))].join(", ")}의 오행이 용신(${names})입니다.` : `용신(${names})의 초성이 없습니다.` },
    { id: "flow", label: "성과 이름의 소리가 부딪히지 않음", met: flow.smooth, detail: `${flow.elements.join(" → ")}. ${flow.smooth ? "이어진 소리가 서로 돕거나 같습니다." : "이어진 소리에 서로 이기는(상극) 오행이 있습니다."}` },
    strokes.length && { id: "strokes", label: "획수의 네 격이 모두 좋은 수", met: !badStrokes.length, detail: badStrokes.length ? `${badStrokes.join(", ")}이 좋은 수가 아닙니다.` : strokes.map(({ name, value }) => `${name} ${value}획`).join(", ") },
  ].filter(Boolean);
}

export const scoreOf = (conditions) => {
  const met = conditions.filter((condition) => condition.met).length;
  return { met, total: conditions.length, score: Math.round((met / conditions.length) * 100) };
};

function soundFlow(surname, pair, options) {
  const elements = [surname.hangul.at(-1), ...pair.map(({ syllable }) => syllable)].map((syllable) => sound(syllable, options.basis).initialElement);
  return { elements, smooth: !elements.slice(1).some((element, index) => controls[element] === elements[index] || controls[elements[index]] === element) };
}

function candidates(hanja, syllable, options, cache) {
  if (!cache.has(syllable)) {
    const favorites = favoriteHanja[syllable] || [];
    const all = hanja.byReading.get(syllable) || [];
    const picked = favorites.map((char) => all.find((entry) => entry.char === char)).filter(Boolean);
    const extra = options.rare ? all.filter((entry) => entry.common && !picked.includes(entry) && entry.words.length && !entry.words.some((word) => unfitMeaning.test(word))) : [];
    cache.set(syllable, [...picked.map((entry, index) => ({ entry, order: index })), ...extra.map((entry) => ({ entry, order: 100 + entry.strokes }))]);
  }
  return cache.get(syllable);
}

const passes = {
  hanja: ([a, b]) => (a.isTarget || b.isTarget) && !a.harmful && !b.harmful,
  initial: ([a, b]) => (a.double || b.double) && !a.initialHarmful && !b.initialHarmful,
  vowel: ([a, b]) => (a.vowelFits || b.vowelFits) && !a.vowelHarmful && !b.vowelHarmful,
};

/**
 * need: { targets, helpful, avoid }  (classic.js의 readNeeds 결과)
 * surname: { hangul, hanja, strokes }
 * options: { initial, vowel, strokes, basis, rare }
 * extra: { exclude: Set(이미 본 이름 소리), seed: 정수면 무작위로 뽑는다, letters: 이 초성이 들어간 이름만 }
 */
export function recommendNames(hanja, need, surname, gender, givenOptions = {}, limit = 12, { exclude = new Set(), seed = null, letters = [], only = null } = {}) {
  const options = { ...defaultOptions, ...givenOptions };
  const cache = new Map();
  const random = seed === null ? null : randomFrom(seed);
  // 무작위로 계속 뽑을 때는 금방 바닥나지 않게 덜 쓰는 한자도 뒤 순서로 넣는다.
  const wide = random ? { ...options, rare: true } : options;
  const sounds = [...new Set([...(gender ? nameSounds[gender] : mixSounds()), ...(random ? (gender ? moreSounds[gender] : [...moreSounds.남성, ...moreSounds.여성]) : [])])];
  if (only) sounds.splice(0, sounds.length, ...only);
  const found = new Map();
  let combinations = 0;

  sounds.forEach((name, order) => {
    const [first, second] = name;
    if (name.length !== 2 || surname.hangul.at(-1) === first) return;
    if (letters.length && ![...name].some((syllable) => letters.includes(sound(syllable, options.basis).initial))) return;
    for (const a of candidates(hanja, first, wide, cache)) {
      const left = judgeSyllable(first, a.entry, need, options);
      if (left.harmful) continue;
      for (const b of candidates(hanja, second, wide, cache)) {
        if (a.entry.char === b.entry.char) continue;
        const pair = [left, judgeSyllable(second, b.entry, need, options)];
        if (!passes.hanja(pair) || (options.initial && !passes.initial(pair)) || (options.vowel && !passes.vowel(pair))) continue;
        const grades = strokeGrades(surname.strokes, a.entry.strokes, b.entry.strokes);
        if (options.strokes && !grades.every((grade) => grade.good)) continue;
        combinations += 1;
        const { met } = scoreOf(checkConditions(pair, surname, need, options));
        const item = { name, met, rank: a.order + b.order, order, pair, grades };
        found.set(name, [...(found.get(name) || []), item].sort(byConditions).slice(0, 6));
      }
    }
  });

  const remaining = [...found.values()].filter(([{ name }]) => !exclude.has(name));
  const ranked = random ? shuffle(remaining, random) : remaining.sort((x, y) => byConditions(x[0], y[0]));
  const names = spread(ranked, limit).map(([best, ...others]) => ({
    ...describeName(best, surname, need, options),
    others: others.slice(0, 2).map((item) => item.pair.map(({ entry }) => entry.char).join("")),
  }));
  return { names, nameCount: found.size, combinations, exhausted: found.size > 0 && remaining.length === 0 };
}

// 맞은 조건이 많은 것이 먼저다. 같으면 이름 소리와 한자를 적어 둔 목록(pool.js)의 순서를 따른다.
const byConditions = (x, y) => y.met - x.met || x.order - y.order || x.rank - y.rank;

function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// 맞은 조건이 많은 이름부터 내되, 같은 수끼리는 무작위로 섞는다. 한자도 맞은 수가 같은 것 가운데 아무거나 고른다.
function shuffle(list, random) {
  return list
    .map((items) => {
      const close = items.filter((item) => item.met === items[0].met);
      const pick = close[Math.floor(random() * close.length)];
      return { items: [pick, ...items.filter((item) => item !== pick)], key: random() };
    })
    .sort((a, b) => b.items[0].met - a.items[0].met || a.key - b.key)
    .map(({ items }) => items);
}

const mixSounds = () => nameSounds.남성.flatMap((name, index) => [name, nameSounds.여성[index]]).concat(nameSounds.여성.slice(nameSounds.남성.length)).filter(Boolean);

// 비슷한 이름이 줄지어 나오지 않게, 첫 글자와 한자마다 두 번까지만 먼저 뽑는다.
// 한자가 이미 두 번 나왔으면 맞은 조건 수가 같은 다른 한자를 쓴다. 모자라면 남은 이름을 순서대로 채운다.
function spread(ranked, limit) {
  const seen = {};
  const front = [], rest = [];
  for (const items of ranked) {
    if (front.length >= limit) break;
    const keys = ({ name, pair }) => [name[0], ...pair.map(({ entry }) => entry.char)];
    const pick = items.find((item) => item.met === items[0].met && keys(item).every((key) => (seen[key] || 0) < 2));
    if (!pick) {
      rest.push(items);
      continue;
    }
    keys(pick).forEach((key) => (seen[key] = (seen[key] || 0) + 1));
    front.push([pick, ...items.filter((item) => item !== pick)]);
  }
  return [...front, ...rest].slice(0, limit);
}

const kindText = { both: "부수와 뜻", radical: "부수", custom: "부수(유파에 따라 다름)", meaning: "뜻", mixed: "부수(뜻은 다른 오행)" };
function describeName({ name, pair, grades }, surname, need, options) {
  const conditions = checkConditions(pair, surname, need, options);
  return {
    name: surname.hangul + name,
    hanja: surname.hanja + pair.map(({ entry }) => entry.char).join(""),
    syllables: pair.map(({ syllable, entry, voice, isTarget, initialFits, vowelFits, double }) => ({
      syllable, hanja: entry.char, words: entry.words.slice(0, 3), strokes: entry.strokes,
      element: entry.element, elementBasis: kindText[entry.kind] || "",
      initial: voice.initial, initialElement: voice.initialElement, vowel: voice.vowel, vowelElement: voice.vowelElement,
      fits: { hanja: isTarget, initial: initialFits, vowel: vowelFits, double },
    })),
    strokes: grades,
    strokesGood: grades.length ? grades.every((grade) => grade.good) : null,
    grade: gradeName(pair, grades, options),
    ...scoreOf(conditions), conditions,
    soundFlow: soundFlow(surname, pair, options),
  };
}

// 앱 0.5.2까지 쓰는 등급. 새 화면은 conditions와 score를 쓴다.
export const gradeOrder = ["아쉬움", "보통", "좋음"];
// 좋음: 용신 한자가 있고 피할 한자가 없으며, 초성도 맞거나 해롭지 않다.
// 보통: 피할 한자가 없고 초성도 해롭지 않거나, 피할 것이 섞였어도 용신이나 돕는 기운이 함께 있다.
// 획수나 모음 조건을 켰는데 맞지 않으면 하나씩 내린다.
function gradeName(pair, strokes, options) {
  const target = pair.some((part) => part.isTarget), goodInitial = pair.some((part) => part.initialFits);
  const badHanja = pair.some((part) => part.harmful), badInitial = pair.some((part) => part.initialHarmful);
  const helped = target || goodInitial || pair.some((part) => part.helpful);
  let level = target && !badHanja && (goodInitial || !badInitial) ? 2 : badHanja ? (target ? 1 : 0) : !badInitial || helped ? 1 : 0;
  if (options.strokes && strokes.length && !strokes.every((item) => item.good)) level -= 1;
  if (options.vowel && !pair.some((part) => part.vowelFits) && pair.some((part) => part.vowelHarmful)) level -= 1;
  return gradeOrder[Math.max(0, level)];
}

function gradeReasons(pair, strokes, need, options) {
  const list = (test) => pair.filter(test);
  const chars = (parts) => parts.map(({ entry }) => entry.char).join(", ");
  const letters = (parts) => [...new Set(parts.map(({ voice }) => voice.initial))].join(", ");
  const reasons = [];
  const target = list((part) => part.isTarget), helpful = list((part) => part.helpful && !part.isTarget), harmful = list((part) => part.harmful);
  if (target.length) reasons.push(`한자 ${chars(target)}: 용신 ${need.targets.join(", ")} 기운을 채웁니다.`);
  else reasons.push(`용신 ${need.targets.join(", ")} 기운의 한자가 없습니다.`);
  if (helpful.length) reasons.push(`한자 ${chars(helpful)}: 용신은 아니지만 도움이 되는 기운입니다.`);
  if (harmful.length) reasons.push(`한자 ${chars(harmful)}: 이 사주에서 피하는 기운입니다.`);
  const good = list((part) => part.initialFits), bad = list((part) => part.initialHarmful);
  if (good.length) reasons.push(`초성 ${letters(good)}: 용신과 맞습니다.`);
  if (bad.length) reasons.push(`초성 ${letters(bad)}: 피하면 좋은 초성입니다.`);
  if (!good.length && !bad.length) reasons.push("초성은 해롭지 않습니다.");
  if (options.vowel) reasons.push(pair.some((part) => part.vowelFits) ? "모음이 용신과 맞습니다." : "모음은 용신과 맞지 않습니다.");
  if (options.strokes && strokes.length) reasons.push(strokes.every((item) => item.good) ? "획수가 모두 좋은 수입니다." : "획수에 좋지 않은 수가 있습니다.");
  return reasons;
}

// 화면에 나온 이름을 한자까지 그대로 다시 설명한다. 자료에 없는 글자나 음이면 null.
export function describeShown(hanja, need, surname, given, chars, givenOptions = {}) {
  const options = { ...defaultOptions, ...givenOptions };
  const entries = [...chars].map((char, index) => (hanja.byReading.get([...given][index]) || []).find((entry) => entry.char === char));
  if (entries.length !== [...given].length || entries.some((entry) => !entry)) return null;
  const pair = entries.map((entry, index) => judgeSyllable([...given][index], entry, need, options));
  const grades = pair.length === 2 ? strokeGrades(surname.strokes, entries[0].strokes, entries[1].strokes) : [];
  return describeName({ name: given, pair, grades }, surname, need, options);
}

// 사용자가 적은 한글 이름에 맞는 한자를 찾아 등급을 매긴다.
export function checkName(hanja, need, surname, gender, given, givenOptions = {}, limit = 5) {
  const options = { ...defaultOptions, ...givenOptions };
  const cache = new Map();
  const lists = [...given].map((syllable) => candidates(hanja, syllable, { ...options, rare: true }, cache).map(({ entry, order }) => ({ ...judgeSyllable(syllable, entry, need, options), order })));
  const missing = [...given].filter((_, index) => !lists[index].length);
  const alternatives = () => similarNames(hanja, need, surname, gender, given, options);
  if (missing.length) {
    return { given, grade: null, met: 0, total: 0, score: null, reasons: [], names: [], alternatives: alternatives(), message: `'${[...new Set(missing)].join("', '")}'에 맞는 한자를 찾지 못했습니다. 한글로만 짓거나 다른 글자로 바꿔 보세요.` };
  }
  const pairs = lists.length === 1 ? lists[0].map((part) => [part]) : lists[0].flatMap((a) => lists[1].filter((b) => a.entry.char !== b.entry.char).map((b) => [a, b]));
  const items = pairs.map((pair) => {
    const grades = pair.length === 2 ? strokeGrades(surname.strokes, pair[0].entry.strokes, pair[1].entry.strokes) : [];
    return { name: given, pair, grades, ...scoreOf(checkConditions(pair, surname, need, options)), order: 0, rank: pair.reduce((sum, part) => sum + part.order, 0) };
  }).sort(byConditions);
  const seen = {};
  const varied = items.filter(({ pair }) => pair.length === 1 || (pair.every(({ entry }) => (seen[entry.char] || 0) < 2) && pair.forEach(({ entry }) => (seen[entry.char] = (seen[entry.char] || 0) + 1)) === undefined));
  const [best] = items;
  return {
    given, grade: gradeName(best.pair, best.grades, options), met: best.met, total: best.total, score: best.score, reasons: gradeReasons(best.pair, best.grades, need, options),
    names: varied.slice(0, limit).map((item) => ({ ...describeName(item, surname, need, options), others: [], reasons: gradeReasons(item.pair, item.grades, need, options) })),
    alternatives: best.met === best.total ? [] : alternatives(), message: "",
  };
}

// 한 글자만 바꾸면 조건이 모두 맞는 이름
function similarNames(hanja, need, surname, gender, given, options) {
  const known = gender ? nameSounds[gender] : mixSounds();
  const near = new Set([...known, ...(gender ? moreSounds[gender] : [...moreSounds.남성, ...moreSounds.여성])].filter((name) => name !== given && [...given].some((syllable, index) => (given.length === 1 ? name.includes(syllable) : name[index] === syllable))));
  const { names } = recommendNames(hanja, need, surname, gender, options, 4, { only: near });
  return names.filter(({ met, total }) => met === total).map(({ name }) => name.slice(surname.hangul.length));
}

// 조건을 하나씩 더할 때 인명용 한자 가운데 용신에 맞는 글자가 몇 자 남는지 센다(획수는 두 글자가 정해져야 알 수 있어 뺀다).
export function countHanja(hanja, need, basis) {
  const rows = hanja.entries.filter((entry) => need.targets.includes(entry.element) && entry.kind !== "mixed");
  const fits = (entry, test) => entry.readings.some((reading) => test(sound(reading, basis)));
  const initial = (voice) => need.targets.includes(voice.initialElement);
  const vowel = (voice) => need.targets.includes(voice.vowelElement) || need.targets.includes(feeds[voice.vowelElement]);
  return {
    total: hanja.entries.length,
    hanja: rows.length,
    initial: rows.filter((entry) => fits(entry, initial)).length,
    vowel: rows.filter((entry) => fits(entry, vowel)).length,
    initialVowel: rows.filter((entry) => fits(entry, (voice) => initial(voice) && vowel(voice))).length,
  };
}

// 후보가 적을 때 어느 조건을 풀면 늘어나는지 알려 준다.
export function relaxHints(hanja, need, surname, gender, options) {
  const now = recommendNames(hanja, need, surname, gender, options, 0).nameCount;
  return ["strokes", "vowel", "initial", "rare"]
    .filter((key) => (key === "rare" ? !options.rare : options[key]))
    .map((key) => ({ option: key, nameCount: recommendNames(hanja, need, surname, gender, { ...options, [key]: key === "rare" }, 0).nameCount }))
    .filter((hint) => hint.nameCount > now)
    .sort((a, b) => b.nameCount - a.nameCount);
}

export const isBasis = (value) => Object.hasOwn(initialBases, value);
