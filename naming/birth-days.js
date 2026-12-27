// 출산 날짜 고르기: 예정일 앞뒤 30일을 임신 주수로 먼저 나누고, 의학적으로 권할 수 있는 날만 사주로 견준다.
// 기준은 docs/naming-rules.md. 날짜는 담당 의사가 정한다.

export const zones = {
  preterm: { label: "37주 전", note: "이른둥이가 될 수 있는 때라 고르지 않습니다." },
  early: { label: "37~38주", note: "의사가 필요하다고 할 때만 정하는 때입니다." },
  full: { label: "39~40주", note: "건강한 임신에서 권하는 때입니다." },
  late: { label: "41주", note: "의사와 유도분만 등을 상의하는 때입니다." },
  over: { label: "42주부터", note: "위험이 커져 기다리지 않는 때입니다." },
};
export const safetyNotice = "이 결과는 재미로 보는 참고 자료입니다. 출산 날짜와 방법은 산모와 아기의 상태를 보고 담당 의사가 정합니다. 자연분만이 가능하면 날짜 때문에 수술을 고르지 마세요. 아프거나 태동이 줄면 날짜와 상관없이 바로 병원에 연락하세요.";

// 예정일은 40주 0일이다.
export function zoneOf(offset) {
  const days = 280 + offset;
  const zone = days < 259 ? "preterm" : days < 273 ? "early" : days < 287 ? "full" : days < 294 ? "late" : "over";
  return { zone, weeks: Math.floor(days / 7), days: days % 7 };
}

const branches = "자축인묘진사오미신유술해";
// 자시는 자정을 넘으면 날짜가 바뀌므로 0시~1시만 본다. 가운데 시각으로 계산한다.
const slots = [...branches].map((branch, index) => ({
  branch,
  start: index ? `${String(index * 2 - 1).padStart(2, "0")}:00` : "00:00",
  end: `${String(index * 2 + 1).padStart(2, "0")}:00`,
  middle: index ? `${String(index * 2).padStart(2, "0")}:00` : "00:30",
}));
const dayBranches = "사오미신"; // 오전 9시~오후 5시

const addDays = (date, amount) => new Date(Date.parse(`${date}T00:00:00Z`) + amount * 86400000).toISOString().slice(0, 10);
const clamp = (value) => Math.max(0, Math.min(100, value));
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const weights = { balance: 0.3, strength: 0.25, climate: 0.15, luck: 0.2, clash: 0.1 };
const climateNeed = { 해: "화", 자: "화", 축: "화", 사: "수", 오: "수", 미: "수" };
const clashOf = { 자: "오", 축: "미", 인: "신", 묘: "유", 진: "술", 사: "해", 오: "자", 미: "축", 신: "인", 유: "묘", 술: "진", 해: "사" };

export function scoreChart(analyses) {
  const { elementScore, strength, pillars } = analyses[0];
  const percent = Object.values(elementScore.percent);
  const need = climateNeed[pillars.month.branch];
  const list = Object.values(pillars).filter(Boolean).map((pillar) => pillar.branch);
  const clashes = list.flatMap((branch, index) => list.slice(index + 1).filter((other) => clashOf[branch] === other)).length;
  const luckOf = ({ daewoon }) => average(daewoon.cycles.slice(0, 6).map(({ luck }) => clamp(50 + luck.scores.전체운 * 25)));
  const parts = {
    balance: clamp(100 - percent.reduce((sum, value) => sum + Math.abs(value - 20), 0) / 1.2),
    strength: clamp(100 - Math.abs(strength.support - 45) * 2.5),
    climate: need ? clamp(elementScore.percent[need] * 5) : 100,
    luck: average(analyses.map(luckOf)),
    clash: clamp(100 - clashes * 40),
  };
  const total = Object.entries(weights).reduce((sum, [key, weight]) => sum + parts[key] * weight, 0);
  return { total: Math.round(total), parts: Object.fromEntries(Object.entries(parts).map(([key, value]) => [key, Math.round(value)])), clashes, climateNeed: need || null };
}

function reasonsOf(score, analysis) {
  const { percent } = analysis.elementScore;
  const missing = Object.keys(percent).filter((element) => percent[element] === 0);
  const good = [], weak = [];
  if (!missing.length) good.push("다섯 오행이 모두 있습니다.");
  else weak.push(`${missing.join(", ")} 기운이 없습니다.`);
  if (analysis.strength.label === "중화") good.push("일간의 힘이 치우치지 않습니다.");
  else weak.push(`일간의 힘이 ${analysis.strength.label === "신강" ? "강한" : "약한"} 편입니다.`);
  if (score.climateNeed) (score.parts.climate >= 75 ? good : weak).push(`계절에 필요한 ${score.climateNeed} 기운이 ${percent[score.climateNeed]}%입니다.`);
  if (score.parts.luck >= 60) good.push("60대까지의 큰 흐름(대운)이 좋은 편입니다.");
  else if (score.parts.luck < 45) weak.push("대운에서 힘든 시기가 더 많습니다.");
  if (score.clashes) weak.push(`서로 부딪히는 글자(충)가 ${score.clashes}쌍 있습니다.`);
  else good.push("서로 부딪히는 글자(충)가 없습니다.");
  return { good, weak };
}

/**
 * analyze(date, time, gender) → app.js의 analyzeSaju 결과. 날짜를 찾지 못하면 null
 * options: { gender: "남성" | "여성" | "", allHours, includeEarly, includeLate, today }
 */
export async function chooseBirthDays(analyze, dueDate, options, limit = 5) {
  const genders = options.gender ? [options.gender] : ["남성", "여성"];
  const judged = ["full", ...(options.includeEarly ? ["early"] : []), ...(options.includeLate ? ["late"] : [])];
  const calendar = [];
  for (let offset = -30; offset <= 30; offset += 1) {
    const date = addDays(dueDate, offset);
    const day = { date, weekday: "일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()], offset, ...zoneOf(offset), past: date < options.today, times: [] };
    calendar.push(day);
    if (day.past || !judged.includes(day.zone)) continue;
    for (const slot of slots.filter(({ branch }) => options.allHours || dayBranches.includes(branch))) {
      const [before, after] = [await analyze(date, slot.start, genders[0]), await analyze(date, minuteBefore(slot.end), genders[0])];
      if (!before || !after) continue;
      // 이 시간 안에 절기가 바뀌면 몇 분 차이로 사주가 달라지므로 뺀다.
      if (before.calendarDay.current_term.minutes !== after.calendarDay.current_term.minutes) continue;
      const analyses = await Promise.all(genders.map((gender) => analyze(date, slot.middle, gender)));
      const score = scoreChart(analyses);
      day.times.push({ ...slot, score, analysis: analyses[0], reasons: reasonsOf(score, analyses[0]) });
    }
    day.times.sort((a, b) => b.score.total - a.score.total);
    day.score = day.times[0]?.score.total;
  }
  const best = calendar.filter((day) => day.times.length).sort((a, b) => b.score - a.score || Math.abs(a.offset) - Math.abs(b.offset)).slice(0, limit);
  return { calendar, best };
}

function minuteBefore(time) {
  const minutes = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) - 1;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
