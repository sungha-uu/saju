// 이름 초성의 오행이 타고난 사주에서 무엇을 채우고 무엇을 더하는지 계산해 AI에 넘길 자료를 만든다.
// 초성의 오행 표는 naming/rules.js에 있고, 여기서는 작명소가 널리 쓰는 기준(ㅁㅂㅍ 수, ㅇㅎ 토)을 쓴다. 뜻은 docs/sayings-harness.md의 "이름의 오행"에 있다.
import { sound } from "../naming/rules.js";

const order = ["목", "화", "토", "금", "수"];
const groups = ["비겁", "식상", "재성", "관성", "인성"];
const basis = "unhae";
// 세 글자부터 많다고 말한다. 화면과 같은 글자 수를 쓰고 비율은 쓰지 않는다.
const many = 3;

const judge = (element, { count, onlyHidden }, { targets, helpful, avoid }) => {
  const state = count ? `사주에 ${count}개` : onlyHidden ? "사주에 0개*(속에만 있음)" : "사주에 0개";
  const role = targets.includes(element) ? "용신" : helpful.includes(element) ? "희신" : avoid.includes(element) ? "기신" : "";
  if (role === "기신" || count >= many) return { state, role, effect: count ? "넘치거나 반기지 않는 기운을 더함" : "빈자리는 채우지만 반기지 않는 기운" };
  if (!count || role) return { state, role, effect: count ? "반기는 기운을 보탬" : "모자란 기운을 보완" };
  return { state, role, effect: "달라지는 것 없음" };
};

// 두 글자에서 다섯 글자의 한글 이름만 본다. 별명이나 영문이면 null을 돌려주고, AI는 이름을 풀이에 쓰지 않는다.
export function nameElements(name, { dayElement, counts, needs }) {
  if (!/^[가-힣]{2,5}$/.test(name)) return null;
  const syllables = [...name].map((syllable) => ({ syllable, initial: sound(syllable, basis).initial, element: sound(syllable, basis).initialElement }));
  const effects = order.filter((element) => syllables.some((one) => one.element === element)).map((element) => ({
    element,
    group: groups[(order.indexOf(element) - order.indexOf(dayElement) + 5) % 5],
    from: syllables.filter((one) => one.element === element).map((one) => one.syllable),
    ...judge(element, counts.find((one) => one.element === element), needs),
  }));
  return { syllables, effects };
}

export function nameElementsPrompt(found) {
  if (!found) return "";
  return `

[이름의 오행] 이름 초성의 소리로 본 값. 한자와 획수는 모름
${found.syllables.map(({ syllable, initial, element }) => `${syllable}(${initial}) ${element}`).join(", ")}
${found.effects.map(({ element, group, from, state, role, effect }) => `${element}: 이름의 ${from.join(", ")}. 이 사람에게 ${group}. ${state}${role ? `, ${role}` : ""}. → ${effect}`).join("\n")}`;
}
