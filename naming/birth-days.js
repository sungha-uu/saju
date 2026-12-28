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
/**
 * analyze(date, time) → { analysis, classic, judge }: app.js의 analyzeSaju와 classic.js의 readClassic 결과, 점수를 매기는 함수(birth-score.js). 날짜를 찾지 못하면 null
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
      const { analysis, classic, judge } = await analyze(date, slot.middle);
      day.times.push({ ...slot, ...judge(), analysis, classic });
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
