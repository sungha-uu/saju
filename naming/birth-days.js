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
  // 서울의 해 시각에 맞춰 시(時)를 30분 늦게 바꾸는 곳도 있다. 이 시각부터 end까지는 어느 쪽으로 세어도 같은 시다.
  steadyFrom: index ? `${String(index * 2 - 1).padStart(2, "0")}:30` : "00:00",
}));
const dayBranches = "사오미신"; // 오전 9시~오후 5시

const addDays = (date, amount) => new Date(Date.parse(`${date}T00:00:00Z`) + amount * 86400000).toISOString().slice(0, 10);
const seatNames = { year: "연지", month: "월지", day: "일지", hour: "시지" };
const clashOf = { 자: "오", 축: "미", 인: "신", 묘: "유", 진: "술", 사: "해", 오: "자", 미: "축", 신: "인", 유: "묘", 술: "진", 해: "사" };

// 날짜의 조건은 맞다, 아니다로 가르고, 점수는 앱이 정한 식으로 따로 매긴다. 재료는 글자 수, 『궁통보감』의 글자, 충, 대운처럼
// 누가 세어도 같은 것만 쓴다. 나누는 몫(30·25·20·15·10)은 앱이 정한 값이다. 자세한 것은 docs/naming-rules.md.
// periods: 성별마다 첫 여섯 대운이 데려오는 용신의 수. 성별을 모르면 둘을 평균한다.
export function checkChart({ pillars, dayMaster }, { elements, strength, gods }, periods) {
  const missing = elements.filter(({ count }) => !count).map(({ element }) => element);
  const { stem, element } = gods.climate.first;
  const holders = Object.entries(pillars).filter(([, pillar]) => pillar);
  const shown = holders.some(([, pillar]) => pillar.stem === stem);
  const hiddenIn = elements.find((item) => item.element === element).hidden.filter((item) => item.stem === stem).map(({ branch }) => branch);
  const pairs = holders.flatMap(([seat, pillar], index) => holders.slice(index + 1).filter(([, other]) => clashOf[pillar.branch] === other.branch).map(([other]) => `${seatNames[seat]}와 ${seatNames[other]}`));
  const conditions = [
    { id: "elements", label: "오행이 모두 있음", met: !missing.length, detail: missing.length ? `겉에 드러난 글자에 ${missing.join(", ")} 기운이 없습니다.` : "겉에 드러난 여덟 글자에 다섯 오행이 모두 있습니다." },
    { id: "climate", label: "계절에 필요한 글자가 있음", met: shown || hiddenIn.length > 0, detail: `『궁통보감』이 먼저 꼽는 글자는 ${stem}(${element})입니다. ${shown ? "천간에 있습니다." : hiddenIn.length ? `${hiddenIn.join(", ")} 속에 있습니다.` : "이 사주에는 없습니다."}` },
    { id: "root", label: "일간이 뿌리를 둠", met: strength.roots.length > 0, detail: strength.roots.length ? `${strength.roots.map((root) => root.branch).join(", ")} 속에 일간 ${dayMaster.stem}의 ${dayMaster.element} 기운이 있습니다.` : `지지 속에 일간 ${dayMaster.stem}의 ${dayMaster.element} 기운이 없습니다.` },
    { id: "clash", label: "충이 없음", met: !pairs.length, detail: pairs.length ? `${pairs.join(", ")}가 서로 부딪힙니다.` : "네 지지 가운데 서로 부딪히는 글자가 없습니다." },
  ];
  const met = conditions.filter((condition) => condition.met).length;
  const parts = scoreParts({ pillars: holders.map(([, pillar]) => pillar), elements, strength, gods, clashes: pairs.length, periods });
  return { conditions, met, total: conditions.length, parts, score: Math.round(parts.reduce((sum, part) => sum + part.points, 0)) };
}

// 계절에 필요한 글자가 천간에 드러나면 몫을 다 받고, 지지 속에만 있으면 절반을 받는다.
function lettersHeld(stems, pillars, elements) {
  return Math.max(0, ...stems.map((stem) => (pillars.some((pillar) => pillar.stem === stem) ? 1 : elements.some(({ hidden }) => hidden.some((item) => item.stem === stem)) ? 0.5 : 0)));
}

function scoreParts({ pillars, elements, strength, gods, clashes, periods }) {
  const { first, next } = gods.climate;
  const held = [lettersHeld([first.stem], pillars, elements), lettersHeld(next.map(({ stem }) => stem), pillars, elements)];
  // 돕는 글자와 그렇지 않은 글자의 차이. 일간을 뺀 일곱 글자라 3개나 4개면 가장 고르다.
  const gap = Math.abs(strength.helpers * 2 - strength.total);
  const luck = periods.reduce((sum, count) => sum + count, 0) / periods.length;
  return [
    { id: "elements", label: "오행의 고름", max: 30, points: elements.filter(({ count }) => count).length * 6, how: "겉에 있는 오행 하나마다 6점" },
    { id: "climate", label: "계절에 필요한 글자", max: 25, points: next.length ? held[0] * 15 + held[1] * 10 : held[0] * 25, how: next.length ? "먼저 꼽는 글자 15점, 다음 글자 10점. 지지 속에만 있으면 절반" : "꼽는 글자 25점. 지지 속에만 있으면 절반" },
    { id: "strength", label: "힘의 균형", max: 20, points: Math.max(0, 15 - (gap - 1) * 3.75) + (strength.roots.length ? 5 : 0), how: "일간을 돕는 글자가 절반에 가까울수록 15점까지, 뿌리가 있으면 5점" },
    { id: "clash", label: "충 없음", max: 15, points: Math.max(0, 15 - clashes * 7.5), how: "부딪히는 짝 하나마다 7.5점을 뺌" },
    { id: "luck", label: "대운", max: 10, points: (luck / 6) * 10, how: "첫 여섯 대운 가운데 용신이 들어오는 대운의 비율" },
  ];
}

/**
 * analyze(date, time) → { analysis, classic, periods }: app.js의 analyzeSaju와 classic.js의 readClassic 결과, 대운이 데려오는 용신의 수. 날짜를 찾지 못하면 null
 * options: { allHours, includeEarly, includeLate, today }
 */
export async function chooseBirthDays(analyze, dueDate, options, limit = 5) {
  const judged = ["full", ...(options.includeEarly ? ["early"] : []), ...(options.includeLate ? ["late"] : [])];
  const calendar = [];
  for (let offset = -30; offset <= 30; offset += 1) {
    const date = addDays(dueDate, offset);
    const day = { date, weekday: "일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()], offset, ...zoneOf(offset), past: date < options.today, times: [] };
    calendar.push(day);
    if (day.past || !judged.includes(day.zone)) continue;
    for (const slot of slots.filter(({ branch }) => options.allHours || dayBranches.includes(branch))) {
      const [before, after] = [await analyze(date, slot.start), await analyze(date, minuteBefore(slot.end))];
      if (!before || !after) continue;
      // 이 시간 안에 절기가 바뀌면 몇 분 차이로 사주가 달라지므로 뺀다.
      if (before.analysis.calendarDay.current_term.minutes !== after.analysis.calendarDay.current_term.minutes) continue;
      const { analysis, classic, periods } = await analyze(date, slot.middle);
      day.times.push({ ...slot, ...checkChart(analysis, classic, periods), analysis, classic });
    }
    // 점수가 높은 시간이 먼저고, 같으면 이른 시간이 먼저다.
    day.times.sort((a, b) => b.score - a.score || a.start.localeCompare(b.start));
    day.score = day.times[0]?.score;
  }
  // 점수가 같으면 예정일에 가까운 날이 먼저다.
  const best = calendar.filter((day) => day.times.length).sort((a, b) => b.score - a.score || Math.abs(a.offset) - Math.abs(b.offset)).slice(0, limit);
  return { calendar, best };
}

function minuteBefore(time) {
  const minutes = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) - 1;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
