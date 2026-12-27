// 이름 추천: 사주의 용신을 이름 글자의 한자와 소리로 채운다. 기준은 docs/naming-rules.md.
import { hanjaElement, initialBases, originalStrokes, sound, strokeGrades } from "./rules.js";
import { favoriteHanja, nameSounds, surnames, unfitMeaning } from "./pool.js";

const feeds = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const controls = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };
const kindScore = { both: 10, radical: 8, custom: 6, meaning: 6, mixed: 2, none: 0 };
export const defaultOptions = { initial: false, vowel: false, strokes: false, basis: "haerye", rare: false };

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

// 한 글자가 용신을 얼마나 채우는지. 해로운 오행(favor가 음수)이면 쓰지 않는다.
function judgeSyllable(syllable, entry, need, options) {
  const { yongshin, favor } = need;
  const voice = sound(syllable, options.basis);
  const isTarget = entry.element === yongshin && entry.kind !== "mixed";
  const harmful = favor[entry.element] < 0;
  const meaningScore = harmful ? -8 : entry.element === yongshin ? kindScore[entry.kind] : favor[entry.element] > 0 ? kindScore[entry.kind] * 0.5 : 0;
  const initialFits = voice.initialElement === yongshin;
  const vowelFits = voice.vowelElement === yongshin || feeds[voice.vowelElement] === yongshin;
  return {
    syllable, entry, voice, isTarget, harmful, initialFits, vowelFits,
    double: isTarget && initialFits,
    initialHarmful: favor[voice.initialElement] < 0,
    vowelHarmful: favor[voice.vowelElement] < 0,
    score: meaningScore + (isTarget && initialFits ? (options.initial ? 8 : 4) : options.initial && initialFits ? 3 : 0) + (options.vowel && vowelFits ? 2 : 0),
  };
}

function candidates(hanja, syllable, options, cache) {
  if (!cache.has(syllable)) {
    const favorites = favoriteHanja[syllable] || [];
    const all = hanja.byReading.get(syllable) || [];
    const picked = favorites.map((char) => all.find((entry) => entry.char === char)).filter(Boolean);
    const extra = options.rare ? all.filter((entry) => entry.common && !picked.includes(entry) && entry.words.length && !entry.words.some((word) => unfitMeaning.test(word))) : [];
    cache.set(syllable, [...picked.map((entry, index) => ({ entry, order: index * 0.15 })), ...extra.map((entry) => ({ entry, order: 3 }))]);
  }
  return cache.get(syllable);
}

const passes = {
  hanja: ([a, b]) => (a.isTarget || b.isTarget) && !a.harmful && !b.harmful,
  initial: ([a, b]) => (a.double || b.double) && !a.initialHarmful && !b.initialHarmful,
  vowel: ([a, b]) => (a.vowelFits || b.vowelFits) && !a.vowelHarmful && !b.vowelHarmful,
};

/**
 * need: { yongshin, favor }  (reading.js의 judgeUsefulGods 결과)
 * surname: { hangul, hanja, strokes }
 * options: { initial, vowel, strokes, basis, rare }
 */
export function recommendNames(hanja, need, surname, gender, givenOptions = {}, limit = 12, exclude = new Set()) {
  const options = { ...defaultOptions, ...givenOptions };
  const cache = new Map();
  const sounds = [...new Set(gender ? nameSounds[gender] : mixSounds())];
  const found = new Map();
  let combinations = 0;

  sounds.forEach((name, order) => {
    const [first, second] = name;
    if (name.length !== 2 || surname.hangul.at(-1) === first) return;
    for (const a of candidates(hanja, first, options, cache)) {
      const left = judgeSyllable(first, a.entry, need, options);
      if (left.harmful) continue;
      for (const b of candidates(hanja, second, options, cache)) {
        if (a.entry.char === b.entry.char) continue;
        const pair = [left, judgeSyllable(second, b.entry, need, options)];
        if (!passes.hanja(pair) || (options.initial && !passes.initial(pair)) || (options.vowel && !passes.vowel(pair))) continue;
        const grades = strokeGrades(surname.strokes, a.entry.strokes, b.entry.strokes);
        if (options.strokes && !grades.every((grade) => grade.good)) continue;
        combinations += 1;
        const score = pair[0].score + pair[1].score - a.order - b.order - order * 0.01;
        const item = { name, score, pair, grades };
        found.set(name, [...(found.get(name) || []), item].sort((x, y) => y.score - x.score).slice(0, 6));
      }
    }
  });

  const ranked = [...found.values()].sort((x, y) => y[0].score - x[0].score);
  const names = spread(ranked.filter(([{ name }]) => !exclude.has(name)), limit).map(([best, ...others]) => ({
    ...describeName(best, surname, need, options),
    others: others.slice(0, 2).map((item) => item.pair.map(({ entry }) => entry.char).join("")),
  }));
  return { names, nameCount: found.size, combinations };
}

const mixSounds = () => nameSounds.남성.flatMap((name, index) => [name, nameSounds.여성[index]]).concat(nameSounds.여성.slice(nameSounds.남성.length)).filter(Boolean);

// 비슷한 이름이 줄지어 나오지 않게, 첫 글자와 한자마다 두 번까지만 먼저 뽑는다.
// 한자가 이미 두 번 나왔으면 점수가 비슷한 다른 한자를 쓴다. 모자라면 남은 이름을 순서대로 채운다.
function spread(ranked, limit) {
  const seen = {};
  const front = [], rest = [];
  for (const items of ranked) {
    if (front.length >= limit) break;
    const keys = ({ name, pair }) => [name[0], ...pair.map(({ entry }) => entry.char)];
    const pick = items.find((item) => item.score >= items[0].score - 4 && keys(item).every((key) => (seen[key] || 0) < 2));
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
  const flow = [surname.hangul.at(-1), ...name].map((syllable) => sound(syllable, options.basis).initialElement);
  const clash = flow.slice(1).some((element, index) => controls[element] === flow[index] || controls[flow[index]] === element);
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
    strokesGood: grades.every((grade) => grade.good),
    soundFlow: { elements: flow, smooth: !clash },
  };
}

// 조건을 하나씩 더할 때 인명용 한자 가운데 용신에 맞는 글자가 몇 자 남는지 센다(획수는 두 글자가 정해져야 알 수 있어 뺀다).
export function countHanja(hanja, need, basis) {
  const rows = hanja.entries.filter((entry) => entry.element === need.yongshin && entry.kind !== "mixed");
  const fits = (entry, test) => entry.readings.some((reading) => test(sound(reading, basis)));
  const initial = (voice) => voice.initialElement === need.yongshin;
  const vowel = (voice) => voice.vowelElement === need.yongshin || feeds[voice.vowelElement] === need.yongshin;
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
