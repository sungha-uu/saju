// 상담에서 흔히 듣는 말을 사주 데이터로 되짚은 규칙. 항목 설명과 추가 방법은 docs/sayings-harness.md.
// 항목마다 judge(analysis)가 { key, text }를 돌려준다. key는 판정 이름이고 scripts/check-sayings.mjs가 이 이름으로 집계한다.

const sayingSeats = {
  비겁: "친구처럼 대등한 사이를 바라며, 서로 고집이 부딪히지 않게 각자의 영역을 두는 것이 좋습니다.",
  식상: "챙겨 주고 표현하는 사이를 바라며, 잔소리로 들리지 않게 말의 양을 조절하면 좋습니다.",
  재성: "생활과 살림을 함께 꾸리는 현실적인 사이를 바랍니다.",
  관성: "서로 예의와 책임을 지키는 사이를 바라며, 긴장을 풀 시간이 필요합니다.",
};

function mainTenGod(analysis, seat) {
  const pillar = analysis.pillars[seat];
  return pillar ? getTenGod(analysis.dayMaster, stemInfo(branchInfo(pillar.branch).hidden[0])) : null;
}

// 일간을 뺀 글자 가운데 그 십성 묶음이 겉에 몇 개 있는지 센다. 지장간 곁다리에만 있으면 세지 않는다.
function countGroup(analysis, group) {
  return Object.entries(analysis.pillars).reduce((sum, [seat, pillar]) => {
    if (!pillar) return sum;
    const stemGroup = seat === "day" ? null : readingTenGodGroups[getTenGod(analysis.dayMaster, stemInfo(pillar.stem))];
    return sum + (stemGroup === group) + (readingTenGodGroups[mainTenGod(analysis, seat)] === group);
  }, 0);
}

// 겉에 없으면 약함, 세 개 이상이거나 두 개로 가장 많으면 강함. 이 경계는 풀이를 위해 하네스가 정한 것이다.
function groupPresence(analysis, group) {
  const count = countGroup(analysis, group);
  if (!count) return "약함";
  return count >= 3 || (count === 2 && readingGroupOrder.every((other) => countGroup(analysis, other) <= 2)) ? "강함" : "보통";
}

// 재다신약: 일간의 힘이 약한데 재성이 강한 사주. 돈이 들어오는 때와 그 돈을 쥘 힘이 생기는 때를 나눠 본다.
function isWealthHeavy(analysis) {
  return analysis.classic.strength.label === "약한 편" && groupPresence(analysis, "재성") === "강함";
}

// 겁재를 손재수로 볼 사람인지. 『삼명통회』 권6은 "財多身弱，遇之為奇，財弱身旺，見之為禍"라 해, 힘이 약한 사람에게 겁재는 돕는 글자다.
const peersCostMoney = (analysis) => analysis.classic.strength.label !== "약한 편";

function countTenGod(analysis, tenGod) {
  return Object.entries(analysis.pillars).reduce((sum, [seat, pillar]) => (pillar ? sum + (seat !== "day" && getTenGod(analysis.dayMaster, stemInfo(pillar.stem)) === tenGod) + (mainTenGod(analysis, seat) === tenGod) : sum), 0);
}

// 앞의 십성이 강하고 뒤의 십성이 겉에 하나라도 있으면 맞는다.
const sayingJobs = [
  { key: "연구개발", groups: ["인성", "식상"], text: "배우는 힘과 만들어 내는 힘이 함께 있어 연구, 개발, 기획처럼 파고들어 결과물을 내는 일이 맞습니다." },
  { key: "조직관리", groups: ["관성", "인성"], text: "책임과 배움이 이어져 공직, 관리, 자격이 필요한 일이 맞습니다." },
  { key: "제작판매", groups: ["식상", "재성"], text: "만든 것을 돈으로 바꾸는 흐름이 있어 제작, 영업, 자기 사업이 맞습니다.", heavyText: "재주로 만든 것을 돈으로 바꾸는 흐름이 있습니다. 다만 혼자 다 쥘 힘이 약해, 사업을 크게 벌이기보다 손과 기술로 꾸준히 버는 일이 맞습니다." },
  { key: "경영재무", groups: ["재성", "관성"], text: "돈과 책임을 함께 다루는 힘이 있어 경영, 재무, 운영 관리가 맞습니다.", heavyText: "돈과 책임을 함께 다루는 자리와 이어집니다. 다만 혼자 다 쥘 힘이 약해, 직접 경영하기보다 맡은 몫이 분명한 재무나 운영 일이 맞습니다." },
];

const readingSayings = [
  {
    id: "official-luck",
    title: "관운(보직·승진)",
    judge(analysis) {
      const key = groupPresence(analysis, "관성");
      // 관성이 강해도 감당할 힘이 약하면 자리가 짐이 된다.
      if (key === "강함" && analysis.classic.strength.label === "약한 편") return { key: "강하지만 버거움", text: "벼슬과 자리를 뜻하는 관성은 강한데 그것을 감당할 힘이 약합니다. 보직이나 승진의 자리는 들어오지만 책임이 버겁게 느껴지기 쉬우니, 도와줄 사람과 자격을 먼저 갖추고 맡는 것이 맞습니다." };
      const text = {
        약함: "벼슬과 자리를 뜻하는 관성이 겉으로 드러나지 않습니다. 흔히 관운이 약하다고 하는 모습으로, 부서장 같은 보직이나 승진, 공직의 승급과는 인연이 크지 않다고 봅니다. 직장을 못 다닌다는 뜻이 아니라, 자리보다 전문성으로 인정받는 쪽이 맞는다는 뜻입니다.",
        보통: "벼슬과 자리를 뜻하는 관성이 무난하게 있습니다. 보직이나 승진은 맡은 역할이 분명할 때 따라오는 편으로 봅니다.",
        강함: "벼슬과 자리를 뜻하는 관성이 강합니다. 부서장 같은 보직, 승진, 공직과 인연이 있지만 책임과 부담도 함께 커지기 쉽습니다.",
      }[key];
      return { key, text };
    },
  },
  {
    id: "parents",
    title: "부모",
    judge(analysis) {
      const isStrong = groupPresence(analysis, "인성") === "강함";
      const motherSeat = ["month", "day"].some((seat) => mainTenGod(analysis, seat) === "정인");
      if (isStrong && countTenGod(analysis, "정인") > countTenGod(analysis, "편인") && motherSeat) {
        return { key: "어머니 영향 큼", text: "어머니를 뜻하는 정인이 크고 중심 자리에 있습니다. 어머니의 영향이 크고 부모를 마음에 두는 편으로 보아, 효자·효녀라는 말을 듣기 쉬운 모습입니다." };
      }
      if (isStrong) return { key: "보살핌 큼", text: "보살핌을 뜻하는 인성이 큽니다. 어른이나 스승의 도움을 받는 일이 많고 그만큼 기대도 받는 편으로 봅니다." };
      if (groupPresence(analysis, "인성") === "약함") return { key: "일찍 자립", text: "보살핌을 뜻하는 인성이 드러나지 않습니다. 부모와 사이가 나쁘다는 뜻이 아니라, 일찍부터 스스로 해결하려는 편으로 봅니다." };
      return { key: "무난", text: "부모를 뜻하는 기운이 한쪽으로 치우치지 않아 무난한 사이로 봅니다." };
    },
  },
  {
    id: "spouse-seat",
    title: "배우자 자리(안방)",
    judge(analysis) {
      const tenGod = mainTenGod(analysis, "day");
      const group = readingTenGodGroups[tenGod];
      if (tenGod === "정인") return { key: "어머니", text: "배우자 자리에 어머니를 뜻하는 정인이 있습니다. 흔히 안방에 어머니가 자리 잡았다고 하는 모습입니다. 배우자에게 편안한 보살핌을 바라기 쉬우니, 부모와 부부 사이의 선을 분명히 하면 좋습니다." };
      if (tenGod === "편인") return { key: "보살핌", text: "배우자 자리에 보살핌과 생각을 뜻하는 편인이 있습니다. 이해받기를 바라면서도 혼자 있는 시간이 필요한 편입니다." };
      const star = analysis.input.gender === "여성" ? "관성" : "재성";
      const own = group === star ? "배우자를 뜻하는 기운이 제자리에 있습니다. " : "";
      return { key: group, text: `${own}배우자 자리에 ${readingGroups[group].name}이 있습니다. ${sayingSeats[group]}` };
    },
  },
  {
    id: "job-type",
    title: "맞는 일",
    judge(analysis) {
      const count = (group) => countGroup(analysis, group);
      const sum = (job) => job.groups.reduce((total, group) => total + count(group), 0);
      const matches = sayingJobs
        .filter(({ groups: [main, helper] }) => groupPresence(analysis, main) === "강함" && count(helper))
        .sort((a, b) => sum(b) - sum(a));
      // 글자 수가 같으면 하나를 고를 근거가 없으므로 모두 말한다.
      const best = matches.filter((job) => sum(job) === sum(matches[0]));
      if (best.length) return { key: best[0].key, text: best.map((job) => (isWealthHeavy(analysis) && job.heavyText) || job.text).join(" ") };
      // 가장 많은 십성이 여럿이면 태어난 달의 십성을 앞세운다.
      const season = readingTenGodGroups[mainTenGod(analysis, "month")];
      const top = [...readingGroupOrder].sort((a, b) => count(b) - count(a) || (b === season) - (a === season))[0];
      return { key: `${top} 중심`, text: readingWorkStyle[top] };
    },
  },
  {
    id: "children",
    title: "자녀",
    needsHour: true,
    judge(analysis) {
      const star = analysis.input.gender === "여성" ? "식상" : "관성";
      const presence = groupPresence(analysis, star);
      const lines = {
        약함: `자녀를 뜻하는 ${star}이 드러나지 않습니다. 흔히 자녀운이 크지 않다고 하는 모습입니다. 자녀가 없다는 뜻이 아니며, 자녀를 대하는 태도는 이것만으로 알 수 없습니다.`,
        보통: `자녀를 뜻하는 ${star}이 무난하게 있습니다. 자녀와의 인연도 무난한 편으로 봅니다.`,
        강함: `자녀를 뜻하는 ${star}이 강합니다. 흔히 자녀와의 인연이 깊다고 하는 모습입니다. 자녀를 대하는 태도는 이것만으로 알 수 없습니다.`,
      };
      const seat = mainTenGod(analysis, "hour");
      const seatText = seat ? ` 자녀 자리인 태어난 시에는 ${readingGroups[readingTenGodGroups[seat]].name}이 있습니다.` : "";
      return { key: presence, text: lines[presence] + seatText };
    },
  },
];

// 시를 모르면 열두 시를 모두 넣어 판정이 얼마나 유지되는지 센다.
function countStableHours(analysis, saying, key) {
  return branches.filter((_, index) => {
    const hour = calculateHourPillar(analysis.pillars.day.stem, `${String(index * 2).padStart(2, "0")}:00`);
    const pillars = { ...analysis.pillars, hour };
    return saying.judge({ ...analysis, pillars }).key === key;
  }).length;
}

function buildSayings(analysis) {
  return readingSayings.map((saying) => {
    const { key, text } = saying.judge(analysis);
    let note = "";
    if (!analysis.pillars.hour) {
      const stable = countStableHours(analysis, saying, key);
      if (saying.needsHour) note = "태어난 시가 자녀 자리라 시를 모르면 절반만 볼 수 있습니다.";
      if (stable < 12) note += `${note ? " " : ""}태어난 시에 따라 달라질 수 있습니다. 열두 시 가운데 ${stable}개에서 같은 결과입니다.`;
    }
    return { id: saying.id, title: saying.title, key, text, note };
  });
}
