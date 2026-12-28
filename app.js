const services = {
  saju: {
    eyebrow: "SAJU READING",
    title: "사주팔자",
    description: "만세력 데이터와 명리 계산값을 바탕으로 사주 구조를 분석합니다.",
    fields: [
      { name: "nickname", label: "이름", type: "text", full: true },
      { name: "birthDate", label: "생년월일", type: "dateGroup" },
      { name: "birthTime", label: "출생 시간", type: "time" },
      { name: "calendar", label: "양력/음력", type: "select", options: ["양력", "음력"] },
      { name: "leapMonth", label: "윤달에 태어났어요", type: "checkbox", lunarOnly: "calendar" },
      {
        name: "gender",
        label: "성별",
        type: "select",
        required: true,
        placeholder: "성별 선택",
        options: [
          { label: "남성", value: "남성" },
          { label: "여성", value: "여성" },
        ],
      },
      { name: "unknownTime", label: "출생 시간을 몰라요", type: "checkbox" },
      {
        name: "question",
        label: "궁금한 점",
        type: "textarea",
        placeholder: "예: 올해 금전운 어때?",
        full: true,
      },
    ],
  },
  compatibility: {
    eyebrow: "MATCH READING",
    title: "궁합",
    description: "두 사람의 기본 흐름을 비교해 끌림과 조율 포인트를 확인합니다.",
    fields: [
      { type: "section", label: "나의 정보" },
      { name: "myName", label: "이름", type: "text", full: true },
      { name: "myBirthDate", label: "생년월일", type: "dateGroup" },
      { name: "myBirthTime", label: "출생 시간", type: "time" },
      { name: "myCalendar", label: "양력/음력", type: "select", options: ["양력", "음력"] },
      { name: "myLeapMonth", label: "윤달에 태어났어요", type: "checkbox", lunarOnly: "myCalendar" },
      {
        name: "myGender",
        label: "성별",
        type: "select",
        required: true,
        placeholder: "성별 선택",
        options: [
          { label: "남성", value: "남성" },
          { label: "여성", value: "여성" },
        ],
      },
      { name: "myUnknownTime", label: "출생 시간을 몰라요", type: "checkbox" },
      { type: "section", label: "상대방 정보" },
      { name: "theirName", label: "이름", type: "text", full: true },
      { name: "theirBirthDate", label: "생년월일", type: "dateGroup" },
      { name: "theirBirthTime", label: "출생 시간", type: "time" },
      { name: "theirCalendar", label: "양력/음력", type: "select", options: ["양력", "음력"] },
      { name: "theirLeapMonth", label: "윤달에 태어났어요", type: "checkbox", lunarOnly: "theirCalendar" },
      {
        name: "theirGender",
        label: "성별",
        type: "select",
        required: true,
        placeholder: "성별 선택",
        options: [
          { label: "남성", value: "남성" },
          { label: "여성", value: "여성" },
        ],
      },
      { name: "theirUnknownTime", label: "출생 시간을 몰라요", type: "checkbox" },
      { name: "relation", label: "관계 유형", type: "select", options: ["연인", "썸", "친구", "동료", "가족"], full: true },
      {
        name: "question",
        label: "궁금한 점",
        type: "textarea",
        placeholder: "예: 결혼까지 생각해도 괜찮을까?",
        full: true,
      },
    ],
  },
  daily: {
    eyebrow: "DAILY FLOW",
    title: "오늘의 운세",
    description: "정밀 사주 운세와 간편 띠 운세를 함께 지원합니다.",
    fields: [
      { type: "section", label: "정밀 오늘운세" },
      { name: "dailyName", label: "이름", type: "text", full: true },
      { name: "dailyBirthDate", label: "생년월일", type: "dateGroup" },
      { name: "dailyBirthTime", label: "출생 시간", type: "time" },
      { name: "dailyCalendar", label: "양력/음력", type: "select", options: ["양력", "음력"] },
      { name: "dailyLeapMonth", label: "윤달에 태어났어요", type: "checkbox", lunarOnly: "dailyCalendar" },
      {
        name: "dailyGender",
        label: "성별",
        type: "select",
        placeholder: "성별 선택",
        options: [
          { label: "남성", value: "남성" },
          { label: "여성", value: "여성" },
        ],
      },
      { name: "dailyUnknownTime", label: "출생 시간을 몰라요", type: "checkbox" },
      { type: "section", label: "간편 띠 운세" },
      {
        name: "zodiac",
        label: "띠",
        type: "select",
        placeholder: "띠 선택",
        options: ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"].map((animal) => ({
          label: `${animal}띠`,
          value: animal,
        })),
      },
      { name: "focus", label: "관심 분야", type: "select", options: ["전체", "연애", "일", "돈", "인간관계", "컨디션"], full: true },
      {
        name: "question",
        label: "궁금한 점",
        type: "textarea",
        placeholder: "예: 오늘 계약해도 괜찮을까?",
        full: true,
      },
    ],
  },
  naming: {
    eyebrow: "NAME IDEAS",
    title: "작명",
    description: "성씨와 원하는 이미지를 바탕으로 이름 후보와 느낌을 제안합니다.",
    fields: [
      { name: "surname", label: "성씨", type: "text", placeholder: "예: 김" },
      { name: "purpose", label: "용도", type: "select", options: ["아기 이름", "개명 아이디어", "예명", "닉네임", "브랜드명"] },
      { name: "mood", label: "원하는 느낌", type: "select", options: ["밝은", "단정한", "지적인", "부드러운", "현대적인", "고전적인"] },
      { name: "length", label: "이름 글자 수", type: "select", options: ["2글자", "3글자"] },
      { name: "avoid", label: "피하고 싶은 글자", type: "text", placeholder: "예: 민, 준" },
    ],
  },
};

const state = {
  activeService: "saju",
  recent: [
    { service: "오늘의 운세", title: "차분한 정리운", time: "방금 전" },
    { service: "작명", title: "서윤 · 하린 · 이안", time: "샘플" },
  ],
};

const stems = [
  ["갑", "목", "양"],
  ["을", "목", "음"],
  ["병", "화", "양"],
  ["정", "화", "음"],
  ["무", "토", "양"],
  ["기", "토", "음"],
  ["경", "금", "양"],
  ["신", "금", "음"],
  ["임", "수", "양"],
  ["계", "수", "음"],
];

const branches = [
  ["자", "수", "양", ["계"]],
  ["축", "토", "음", ["기", "계", "신"]],
  ["인", "목", "양", ["갑", "병", "무"]],
  ["묘", "목", "음", ["을"]],
  ["진", "토", "양", ["무", "을", "계"]],
  ["사", "화", "음", ["병", "경", "무"]],
  ["오", "화", "양", ["정", "기"]],
  ["미", "토", "음", ["기", "정", "을"]],
  ["신", "금", "양", ["경", "임", "무"]],
  ["유", "금", "음", ["신"]],
  ["술", "토", "양", ["무", "신", "정"]],
  ["해", "수", "음", ["임", "갑"]],
];

const elementOrder = ["목", "화", "토", "금", "수"];
const elementLabels = { 목: "목", 화: "화", 토: "토", 금: "금", 수: "수" };
const elementFeeds = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const elementControls = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };
const animals = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const branchClashes = { 자: "오", 축: "미", 인: "신", 묘: "유", 진: "술", 사: "해", 오: "자", 미: "축", 신: "인", 유: "묘", 술: "진", 해: "사" };
const koreaTimeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
});
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function init() {
  setToday();
  bindEvents();
  renderService("saju");
  renderRecent();
  refreshIcons();
}

function setToday() {
  $("#todayLabel").textContent = new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());
}

function bindEvents() {
  $$(".service-tab").forEach((button) => button.addEventListener("click", () => renderService(button.dataset.service)));
  $("[data-action='quick-daily']").addEventListener("click", () => renderService("daily"));
  $("[data-action='reset-form']").addEventListener("click", () => renderService(state.activeService));
  $(".favorite-button").addEventListener("click", (event) => event.currentTarget.classList.toggle("active"));
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action='copy-prompt']");
    if (!button) return;
    const prompt = $("#gptPrompt")?.value || "";
    await navigator.clipboard?.writeText(prompt);
    button.innerHTML = `<i data-lucide="check"></i> 복사됨`;
    refreshIcons();
  });
}

function renderService(serviceKey) {
  state.activeService = serviceKey;
  const service = services[serviceKey];

  $$(".service-tab").forEach((button) => button.classList.toggle("active", button.dataset.service === serviceKey));
  $("#serviceEyebrow").textContent = service.eyebrow;
  $("#serviceTitle").textContent = service.title;
  $("#serviceDescription").textContent = service.description;
  $("#formTitle").textContent = `${service.title} 정보 입력`;
  $("#resultTitle").textContent = "프롬프트 생성 완료";

  renderForm(serviceKey, service.fields);
  hideResult();
  refreshIcons();
}

function renderForm(serviceKey, fields) {
  const form = $("#fortuneForm");
  form.noValidate = true;
  form.innerHTML = `
    <div class="field-grid">${fields.map((field) => renderField(field)).join("")}</div>
    <div class="form-actions">
      <button class="primary-button" type="submit"><i data-lucide="wand-sparkles"></i>${serviceKey === "saju" ? "풀이 보기" : "프롬프트 생성"}</button>
    </div>
  `;

  form.querySelectorAll("[data-lunar-only]").forEach((row) => {
    const calendar = form.elements[row.dataset.lunarOnly];
    calendar.addEventListener("change", () => {
      row.hidden = calendar.value !== "음력";
      if (row.hidden) row.querySelector("input").checked = false;
    });
  });

  form.onsubmit = (event) => {
    event.preventDefault();
    if (!validateForm(serviceKey, form)) return;
    renderLoadingThenResult(serviceKey, Object.fromEntries(new FormData(form).entries()));
  };
}

function renderField(field) {
  if (field.type === "section") {
    return `<div class="form-subhead">${field.label}</div>`;
  }

  if (field.type === "select") {
    const options = field.options.map((option) => (typeof option === "string" ? { label: option, value: option } : option));
    return `
      <div class="field ${field.full ? "full" : ""}">
        <label for="${field.name}">${field.label}</label>
        <select id="${field.name}" name="${field.name}" ${field.required ? "required" : ""}>
          ${field.placeholder ? `<option value="" selected disabled>${field.placeholder}</option>` : ""}
          ${options.map((option) => `<option value="${option.value}">${option.label}</option>`).join("")}
        </select>
      </div>
    `;
  }

  if (field.type === "checkbox") {
    return `
      <label class="toggle-row field full" ${field.lunarOnly ? `data-lunar-only="${field.lunarOnly}" hidden` : ""}>
        <span>${field.label}</span>
        <input type="checkbox" name="${field.name}" value="true" />
      </label>
    `;
  }

  if (field.type === "dateGroup") {
    return `
      <fieldset class="field date-group ${field.full ? "full" : ""}" data-date-group="${field.name}">
        <legend>${field.label}</legend>
        <div class="date-inputs">
          <input name="${field.name}Year" type="text" inputmode="numeric" autocomplete="bday-year" maxlength="4" placeholder="년" aria-label="${field.label} 년" />
          <input name="${field.name}Month" type="text" inputmode="numeric" autocomplete="bday-month" maxlength="2" placeholder="월" aria-label="${field.label} 월" />
          <input name="${field.name}Day" type="text" inputmode="numeric" autocomplete="bday-day" maxlength="2" placeholder="일" aria-label="${field.label} 일" />
        </div>
      </fieldset>
    `;
  }

  if (field.type === "textarea") {
    return `
      <div class="field ${field.full ? "full" : ""}">
        <label for="${field.name}">${field.label}</label>
        <textarea id="${field.name}" name="${field.name}" placeholder="${field.placeholder || ""}"></textarea>
      </div>
    `;
  }

  return `
    <div class="field ${field.full ? "full" : ""}">
      <label for="${field.name}">${field.label}</label>
      <input id="${field.name}" name="${field.name}" type="${field.type}" placeholder="${field.placeholder || ""}" />
    </div>
  `;
}

function validateForm(serviceKey, form) {
  const errorBox = form.querySelector(".form-error");
  if (errorBox) errorBox.remove();

  const requiredGenderFields = {
    saju: [["gender", "성별을 선택해야 프롬프트를 생성할 수 있습니다."]],
    compatibility: [
      ["myGender", "나의 성별을 선택해야 궁합 프롬프트를 생성할 수 있습니다."],
      ["theirGender", "상대방 성별을 선택해야 궁합 프롬프트를 생성할 수 있습니다."],
    ],
  }[serviceKey] || [];

  for (const [fieldName, message] of requiredGenderFields) {
    if (!form.elements[fieldName]?.value) {
      form.insertAdjacentHTML("afterbegin", `<div class="form-error">${message}</div>`);
      form.elements[fieldName].focus();
      return false;
    }
  }

  return true;
}

function renderLoadingThenResult(serviceKey, formData) {
  const normalizedData = normalizeFormData(formData);
  showResult();
  $("#resultCard").innerHTML = `
    <div class="result-section">
      <h4>계산 중</h4>
      <p>만세력 JSON을 조회하고 사주 계산값을 구성하고 있습니다.</p>
    </div>
  `;

  window.setTimeout(async () => {
    if (!(await renderResultWithData(serviceKey, normalizedData))) return;
    state.recent.unshift({ service: services[serviceKey].title, title: makeRecentTitle(serviceKey, normalizedData), time: "방금 전" });
    state.recent = state.recent.slice(0, 5);
    renderRecent();
  }, 180);
}

async function renderResultWithData(serviceKey, formData) {
  const enrichedData = { ...formData };
  const lookups = {
    saju: [["calendarDay", "birthDate", "birthTime", "calendar", "leapMonth", "unknownTime"]],
    compatibility: [
      ["myCalendarDay", "myBirthDate", "myBirthTime", "myCalendar", "myLeapMonth", "myUnknownTime"],
      ["theirCalendarDay", "theirBirthDate", "theirBirthTime", "theirCalendar", "theirLeapMonth", "theirUnknownTime"],
    ],
    daily: [["calendarDay", "dailyBirthDate", "dailyBirthTime", "dailyCalendar", "dailyLeapMonth", "dailyUnknownTime"]],
  }[serviceKey] || [];

  for (const [target, dateKey, timeKey, calendarKey, leapKey, unknownKey] of lookups) {
    if (!formData[dateKey]) continue;
    const isLeap = formData[leapKey] === "true";
    const time = formData[unknownKey] === "true" ? "" : formData[timeKey];
    enrichedData[target] = await fetchSajuDay(formData[dateKey], time, formData[calendarKey], isLeap);
    if (isLeap && !enrichedData[target]) {
      $("#resultTitle").textContent = "날짜 확인 필요";
      $("#resultCard").innerHTML = resultSection("윤달 날짜를 찾지 못했습니다", "입력한 해와 달에는 윤달이 없거나 그 날짜가 없습니다. 윤달 선택과 생년월일을 확인해 주세요.");
      return false;
    }
  }
  if (serviceKey === "daily" && enrichedData.calendarDay) {
    const now = new Date();
    enrichedData.todayCalendarDay = await fetchSajuDay(formatDate(now), formatTime(now), "양력");
  }
  renderResult(serviceKey, enrichedData);
  return true;
}

function normalizeFormData(formData) {
  const normalized = { ...formData };
  ["birthDate", "myBirthDate", "theirBirthDate", "dailyBirthDate"].forEach((key) => {
    const year = onlyNumber(formData[`${key}Year`]);
    const month = onlyNumber(formData[`${key}Month`]);
    const day = onlyNumber(formData[`${key}Day`]);
    if (year || month || day) normalized[key] = [String(year).padStart(4, "0"), String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
  });
  return normalized;
}

function makeRecentTitle(serviceKey, data) {
  if (serviceKey === "compatibility") return `${data.myName || "나"} × ${data.theirName || "상대"}`;
  if (serviceKey === "naming") return `${data.surname || "새"}로운 이름 후보`;
  if (serviceKey === "daily") return `${data.focus || "전체"} 흐름`;
  return `${data.nickname || "사용자"}의 명식`;
}

function renderResult(serviceKey, formData) {
  const renderers = { saju: renderSajuResult, compatibility: renderCompatibilityResult, daily: renderDailyResult, naming: renderNamingResult };
  $("#resultTitle").textContent = serviceKey === "saju" ? "사주 풀이" : "프롬프트 생성 완료";
  $("#resultCard").innerHTML = renderers[serviceKey](formData);
  refreshIcons();
}

function hideResult() {
  $(".result-area").hidden = true;
  $("#resultCard").innerHTML = "";
  $(".favorite-button").classList.remove("active");
}

function showResult() {
  $(".result-area").hidden = false;
}

function renderSajuResult(data) {
  if (!data.calendarDay) {
    return resultSection("만세력 조회 실패", "입력한 날짜의 만세력 데이터를 찾지 못했습니다. 현재 정적 JSON 범위는 1900~2050년입니다.");
  }

  const analysis = analyzeSaju(data);
  const prompt = buildGptPrompt(analysis);

  return `
    <div class="score-card">
      <p>${escapeHtml(analysis.input.name)}님의 계산 기반 사주 리포트</p>
      <h4>${analysis.dayMaster.stem}일간 · ${analysis.dayMaster.element} 기운</h4>
    </div>
    <div class="keyword-row">
      ${analysis.keySignals.map((keyword) => `<span class="tag">${keyword}</span>`).join("")}
    </div>
    <div class="result-section">
      <div class="prompt-head">
        <h4>웹 GPT 붙여넣기용 프롬프트</h4>
        <button class="ghost-button compact" type="button" data-action="copy-prompt"><i data-lucide="copy"></i>프롬프트 복사</button>
      </div>
      <textarea id="gptPrompt" class="prompt-box" readonly>${escapeHtml(prompt)}</textarea>
    </div>
    ${renderPillarSection(analysis)}
    ${renderElementSection(analysis)}
    ${renderTenGodSection(analysis)}
    ${renderHiddenStemSection(analysis)}
    ${renderPatternSection(analysis)}
    ${renderDaewoonSection(analysis)}
    ${renderSewoonSection(analysis)}
    ${disclaimer("만세력 계산값과 옛 명리서의 기준을 보여 주는 오락용 결과입니다. 사주는 유파와 상담가에 따라 다르게 풀이하며, 중요한 결정은 현실의 정보와 전문가 조언으로 하세요.")}
  `;
}

function analyzeSaju(data) {
  const unknownTime = data.unknownTime === "true" || !data.birthTime;
  const yearPillar = parsePillar(data.calendarDay.year_ganji);
  const monthPillar = parsePillar(data.calendarDay.month_ganji);
  const dayPillar = parsePillar(data.calendarDay.day_ganji);
  const hourPillar = unknownTime ? null : calculateHourPillar(dayPillar.stem, data.birthTime);
  const pillars = { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar };
  const dayMaster = stemInfo(dayPillar.stem);
  const elementScore = calculateElementScore(pillars);
  const tenGodScore = calculateTenGodScore(dayMaster, pillars);
  const hiddenStemReport = getHiddenStemReport(dayMaster, pillars);
  const pattern = determinePattern(dayMaster, pillars);
  const strength = judgeStrength(dayMaster, tenGodScore);
  const usefulGods = judgeUsefulGods(dayMaster, elementScore, strength, monthPillar);
  const classic = readClassic(dayMaster, pillars);
  const luckContext = { dayMaster, elementScore, strength, usefulGods, pillars };
  const daewoon = calculateDaewoon(data, yearPillar, monthPillar, unknownTime, luckContext);
  const sewoon = calculateSewoon(data, dayMaster, pillars, luckContext);

  const analysis = {
    input: {
      name: data.nickname || "사용자",
      birthDate: data.birthDate,
      birthTime: unknownTime ? "미상" : data.birthTime,
      gender: data.gender,
      calendar: data.calendar || "양력",
      question: data.question?.trim() || "",
    },
    calendarDay: data.calendarDay,
    solarTermNote: data.calendarDay.solar_term_note,
    pillars,
    dayMaster,
    elementScore,
    tenGodScore,
    hiddenStemReport,
    pattern,
    usefulGods,
    daewoon,
    sewoon,
    strength,
    classic,
    needs: readNeeds(classic.gods),
    nameNeeds: readNameNeeds(readNeeds(classic.gods), classic.gods),
    keySignals: [
      `${dayMaster.stem}${dayMaster.element} 일간`,
      `일간의 힘 ${classic.strength.label}`,
      `조후 용신 ${classic.gods.climate.first.element}`,
      unknownTime ? "시주 미상" : `${hourPillar.stem}${hourPillar.branch} 시주`,
    ],
  };
  analysis.reading = buildReading(analysis);
  return analysis;
}

function renderPillarSection(analysis) {
  const items = [
    ["연주", analysis.pillars.year],
    ["월주", analysis.pillars.month],
    ["일주", analysis.pillars.day],
    ["시주", analysis.pillars.hour],
  ];

  return `
    <div class="result-section">
      <h4>사주 명식</h4>
      <div class="pillar-grid">
        ${items
          .map(([label, pillar]) => {
            const value = pillar ? `${pillar.stem}${pillar.branch}` : "미상";
            const sub = pillar ? `${stemInfo(pillar.stem).element}/${branchInfo(pillar.branch).element}` : "출생시간 필요";
            return `<div class="pillar"><b>${value}</b><span>${label}</span><small>${sub}</small></div>`;
          })
          .join("")}
      </div>
      <p class="section-lead">음력 ${analysis.calendarDay.lunar_year}년 ${lunarMonthText(analysis.calendarDay)}월 ${analysis.calendarDay.lunar_day}일, 연주 ${analysis.calendarDay.year_ganji}, 월주 ${analysis.calendarDay.month_ganji}, 일주 ${analysis.calendarDay.day_ganji}</p>
      <p class="section-lead">${analysis.solarTermNote}</p>
    </div>
  `;
}

function renderElementSection(analysis) {
  const { elements } = analysis.classic;
  return `
    <div class="result-section">
      <h4>오행 개수</h4>
      <div class="calc-grid">
        ${elements.map((item) => `<div class="calc-cell"><span>${item.element}</span><b>${countText(item)}</b></div>`).join("")}
      </div>
      <p class="section-lead">겉에 드러난 ${analysis.pillars.hour ? "여덟" : "여섯"} 글자를 센 개수입니다.</p>
      ${elements.filter(({ count }) => !count).map((item) => `<p class="section-lead">${hiddenText(item)}</p>`).join("")}
    </div>
  `;
}

function renderTenGodSection(analysis) {
  return `
    <div class="result-section">
      <h4>십성 개수</h4>
      <div class="calc-grid">
        ${readingGroupOrder.map((group) => `<div class="calc-cell"><span>${group}</span><b>${countGroup(analysis, group)}개</b></div>`).join("")}
      </div>
      <p class="section-lead">일간을 뺀 글자가 나에게 무엇인지 센 개수입니다.</p>
    </div>
  `;
}

function renderHiddenStemSection(analysis) {
  return `
    <div class="result-section">
      <h4>지장간</h4>
      <div class="data-table">
        ${analysis.hiddenStemReport
          .map((row) => `<div><b>${row.label}</b><span>${row.branch}지장간: ${row.hidden.map((item) => `${item.stem}(${item.tenGod})`).join(", ")}</span></div>`)
          .join("")}
      </div>
    </div>
  `;
}

function renderPatternSection(analysis) {
  return `
    <div class="result-section">
      <h4>격국 · 용신</h4>
      <div class="flow-grid">
        <div class="flow-card"><span>격국 후보</span><b>${analysis.pattern.name}</b><p>${analysis.pattern.reason}</p></div>
        <div class="flow-card"><span>일간의 힘</span><b>${analysis.classic.strength.label}</b><p>${strengthText(analysis)}</p></div>
        <div class="flow-card"><span>용신</span><b>${analysis.needs.targets.join(", ")}</b><p>${godsText(analysis.classic.gods)}</p></div>
      </div>
    </div>
  `;
}

function renderDaewoonSection(analysis) {
  return `
    <div class="result-section">
      <h4>10년마다 바뀌는 운(대운)</h4>
      <p class="section-lead">${analysis.daewoon.note}</p>
      <div class="timeline-list">
        ${analysis.daewoon.cycles
          .map((cycle) => `<div class="timeline-item"><span>${cycle.ageText}</span><div><b>${cycle.pillar}${cycle.isCurrent ? " · 지금" : ""}</b><p>${flowHtml(analysis, cycle.pillar)}</p></div></div>`)
          .join("")}
      </div>
    </div>
  `;
}

function renderSewoonSection(analysis) {
  return `
    <div class="result-section">
      <h4>한 해 운(세운)</h4>
      <div class="timeline-list">
        ${analysis.sewoon
          .map((year) => `<div class="timeline-item"><span>${year.year}년</span><div><b>${year.pillar} · ${year.age}세</b><p>${flowHtml(analysis, year.pillar)}</p></div></div>`)
          .join("")}
      </div>
    </div>
  `;
}

const countText = ({ count, onlyHidden }) => `${count}개${onlyHidden ? "*" : ""}`;
function hiddenText({ element, hidden }) {
  const seats = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };
  const places = [...new Set(hidden.map(({ seat, branch }) => `${seats[seat]}의 ${branch}`))];
  return places.length ? `* ${element}: 겉에는 없으나 ${places.join(", ")} 속에 미세하게 들어 있습니다.` : `${element}: 겉에도 속에도 없습니다.`;
}

function strengthText(analysis) {
  const { inSeason, roots, helpers, total } = analysis.classic.strength;
  const seats = { year: "연지", month: "월지", day: "일지", hour: "시지" };
  return `태어난 달이 일간을 ${inSeason ? "돕고" : "돕지 않고"}, 일간을 뺀 ${total}글자 가운데 ${helpers}글자가 돕습니다. 뿌리는 ${roots.length ? roots.map(({ seat, branch }) => `${seats[seat]} ${branch}`).join(", ") : "없음"}.`;
}

// 기준마다 먼저 꼽는 용신을 이유와 함께 적는다. 하나로 합치지 않는다.
function godsText({ climate, balance }) {
  const next = climate.next.map(({ stem, element }) => `${stem}(${element})`).join(", ");
  return [
    `계절로 보면(조후, 『${climate.book}』) ${climate.first.stem}(${climate.first.element}) 먼저${next ? `, 그다음 ${next}` : ""}.`,
    balance.choices.length ? `힘의 균형으로 보면(억부) ${balance.choices.map(({ element, because }) => `${element}(가장 많은 ${because.join(", ")} 때문)`).join(" 또는 ")}.` : "힘의 균형(억부)으로는 강약이 갈려 정하지 않음.",
  ].join(" ");
}

// 들어오는 기둥이 이 사람에게 무엇인지. 십성, 반가운지 부담인지, 충과 육합을 적는다.
function periodText(analysis, pillar) {
  const { dayMaster, pillars, classic } = analysis;
  const { letters, clashes, unions } = readPeriod(typeof pillar === "string" ? parsePillar(pillar) : pillar, dayMaster, pillars, classic.gods);
  return [
    ...letters.map(({ place, element, tenGod, group, verdict }) => `${place} ${tenGod}(${group}, ${element} ${verdict})`),
    clashes.length && `${clashes.join(", ")}와 충`,
    unions.length && `${unions.join(", ")}와 육합`,
  ].filter(Boolean).join(", ");
}

// 풀이 기준 문서의 조건을 AI가 짐작하지 않도록, 조건에 쓰이는 값을 계산해 적어 준다.
function tenGodSummaryPrompt(analysis) {
  const labels = { year: "연", month: "월", day: "일", hour: "시" };
  const seats = Object.keys(labels).filter((seat) => analysis.pillars[seat]);
  const stemGod = (seat) => getTenGod(analysis.dayMaster, stemInfo(analysis.pillars[seat].stem));
  return `[십성 묶음] 비겁은 비견과 겁재, 식상은 식신과 상관, 재성은 편재와 정재, 관성은 편관과 정관, 인성은 편인과 정인. 일간을 뺀 글자의 개수
${readingGroupOrder.map((group) => `${group} ${countGroup(analysis, group)}개(${groupPresence(analysis, group)})`).join(", ")}
천간의 십성: ${seats.filter((seat) => seat !== "day").map((seat) => `${labels[seat]}간 ${stemGod(seat)}`).join(", ")}
지지 중심 글자의 십성: ${seats.map((seat) => `${labels[seat]}지 ${mainTenGod(analysis, seat)}`).join(", ")}`;
}

function flowHtml(analysis, pillar) {
  const { label, reasons } = readFlow(parsePillar(pillar), analysis.dayMaster, analysis.pillars, analysis.classic.gods);
  return `<strong>${label}</strong><br>${reasons.join("<br>")}`;
}

// 화면의 대운, 세운과 같은 판정(좋음, 보통, 나쁨)
function flowText(analysis, pillar) {
  return flowWord(readFlow(pillar, analysis.dayMaster, analysis.pillars, analysis.classic.gods));
}

// 오행마다 왜 반갑거나 부담인지. 대운, 세운, 오늘의 글자에 적힌 판정의 까닭이다.
function verdictPrompt(analysis) {
  return elementOrder.map((element) => {
    const { verdict, whys, season } = judgeElement(analysis.classic.gods, element);
    const because = [...whys.map(({ why }) => why), season && `곁들여 볼 계절: ${season.why}`].filter(Boolean);
    return `${element}: ${verdict}${because.length ? ` (${because.join(" / ")})` : ""}`;
  }).join("\n");
}

// 힘이 약한 사람에게 겁재는 돕는 글자라 손재수로 보지 않는다(『삼명통회』 권6 "財多身弱，遇之為奇，財弱身旺，見之為禍").
// 손재수는 겁재가, 구설수는 원국에 관성이 드러난 사람에게 상관이 천간으로 들어올 때(상관견관)만 적는다.
function cautionText(analysis, pillar) {
  const { letters, clashes } = readPeriod(pillar, analysis.dayMaster, analysis.pillars, analysis.classic.gods);
  if (clashes.some((seat) => ["월지", "일지"].includes(seat))) return `${flowText(analysis, pillar)}, 조심할 점은 붙이지 않음`;
  const [upper] = letters;
  const caution = upper.tenGod === "겁재" && peersCostMoney(analysis) ? "손재수" : upper.tenGod === "상관" && countGroup(analysis, "관성") ? "구설수" : letters.every(({ value }) => value < 0) ? "무리하지 말 것" : "";
  return `${flowText(analysis, pillar)}, 조심할 점 ${caution || "없음"}`;
}

// 태어난 뒤부터 앞으로까지 대운마다 눈에 띄는 해를 골라 "인생 흐름"의 뼈대로 적는다. 어느 해를 짚을지는 여기서 정하고 AI는 말로 풀기만 한다.
function lifeFlowPrompt(analysis) {
  const { dayMaster, pillars, daewoon } = analysis;
  if (daewoon.cycles[0].yearStart === undefined) return "";
  const birthYear = analysis.calendarDay.solar_year;
  const thisYear = new Date().getFullYear();
  const weights = { month: 3, day: 3, year: 1, hour: 1 };

  const describe = (year) => {
    const pillar = yearGanji(year);
    const age = year - birthYear;
    const tenGod = getTenGod(dayMaster, stemInfo(pillar.stem));
    const group = readingTenGodGroups[tenGod];
    const clashes = Object.keys(weights).filter((seat) => pillars[seat] && branchClashes[pillars[seat].branch] === pillar.branch);
    const changesCycle = daewoon.cycles.some((cycle) => cycle.yearStart === year);
    const groups = readPeriod(pillar, dayMaster, pillars, analysis.classic.gods).letters.map((letter) => letter.group);
    const isDoubled = groups[0] === groups[1];
    const score = clashes.reduce((sum, seat) => sum + weights[seat], 0) + (isDoubled ? 2 : 0) + (changesCycle ? 2 : 0);
    const notes = [
      periodText(analysis, pillar),
      isDoubled && `천간과 지지가 모두 ${group}`,
      changesCycle && "대운이 바뀌는 해",
      cautionText(analysis, pillar),
    ].filter(Boolean);
    return { year, score, text: `만 ${age}세(${year}년) ${pillar.stem}${pillar.branch}. ${notes.join(", ")}` };
  };
  const cycles = daewoon.cycles.filter((cycle) => cycle.ageStart <= 80);
  const monthStem = `${pillars.month.stem}${pillars.month.branch}`;
  // 첫 대운 전도 한 구간으로 보고 월주를 쓴다. 한 해뿐이면 지금이 그해일 때만 넣는다. 나이는 짚는 해와 같이 연도 차이로 센다.
  const isBeforeCycles = thisYear < cycles[0].yearStart;
  const spans = [
    cycles[0].yearStart > birthYear + (isBeforeCycles ? 0 : 1) && { from: birthYear, to: cycles[0].yearStart - 1, pillar: monthStem, name: "첫 대운 전, 월주", isNow: isBeforeCycles },
    ...cycles.map((cycle) => ({ from: cycle.yearStart, to: cycle.yearStart + 9, pillar: cycle.pillar, name: "대운", isNow: thisYear >= cycle.yearStart && thisYear <= cycle.yearStart + 9 })),
  ].filter(Boolean);
  const byScore = (a, b) => b.score - a.score || a.year - b.year;
  const yearsOf = ({ from, to }) => Array.from({ length: to - from + 1 }, (_, index) => describe(from + index)).filter(({ year }) => year > birthYear);
  // 구간마다 4점 이상인 해를 둘까지 고르고, 지나온 때에 둘이 안 되면 3점인 해로 채운다.
  // 바로 이어진 해는 점수가 높은 하나만 남긴다.
  const picked = [];
  const pick = (items, limit) => {
    let count = 0;
    for (const item of items.sort(byScore)) {
      if (count < limit && picked.every(({ year }) => Math.abs(year - item.year) > 1)) {
        picked.push(item);
        count += 1;
      }
    }
  };
  spans.forEach((span) => pick(yearsOf(span).filter(({ score }) => score >= 4), 2));
  const pastCount = picked.filter(({ year }) => year < thisYear).length;
  pick(spans.flatMap(yearsOf).filter(({ year, score }) => year < thisYear && score === 3), 2 - pastCount);

  const range = (from, to) => (from === to ? `${from}` : `${from}~${to}`);
  const lines = spans.map((span) => {
    const [stem, branch] = span.pillar;
    const when = span.isNow ? `지금, 이 구간의 ${thisYear - span.from + 1}년째` : span.from > thisYear ? "앞으로" : "지나온 때";
    const years = picked.filter(({ year }) => year >= span.from && year <= span.to).sort((a, b) => a.year - b.year);
    return `- 만 ${range(span.from - birthYear, span.to - birthYear)}세(${range(span.from, span.to)}년), ${when}. ${span.pillar} ${span.name}, ${periodText(analysis, { stem, branch })}, ${flowText(analysis, { stem, branch })}${years.map(({ text }) => `\n  - 콕 집을 나이: ${text}`).join("")}`;
  });
  return `[인생 흐름] 나이는 모두 만 나이(그해 생일이 지난 뒤)
${lines.join("\n")}
올해와 내년은 특별한 나이로 고른 것이 아니라 지금을 말할 때 쓰는 값이다.
올해: ${describe(thisYear).text}
내년: ${describe(thisYear + 1).text}`;
}

// "흙이 딱 하나" 같은 말의 근거가 되도록 겉에 드러난 글자를 오행별로 세어 적는다.
function letterCountPrompt(analysis) {
  const seats = { year: "태어난 해", month: "태어난 달", day: "태어난 날", hour: "태어난 시" };
  const letters = Object.entries(seats).filter(([seat]) => analysis.pillars[seat]).flatMap(([seat, label]) => {
    const { stem, branch } = analysis.pillars[seat];
    return [[`${label} 위 ${stem}`, stemInfo(stem).element], [`${label} 아래 ${branch}`, branchInfo(branch).element]];
  });
  const groupOf = (element) => readingTenGodGroups[getTenGod(analysis.dayMaster, { element, yinyang: analysis.dayMaster.yinyang })];
  return `[글자 수] 사주의 ${letters.length === 8 ? "여덟" : "여섯"} 글자를 오행별로 센 값${letters.length === 8 ? "" : ". 태어난 시를 몰라 시의 두 글자는 빠짐"}
${["목", "화", "토", "금", "수"].map((element) => {
    const found = letters.filter(([, own]) => own === element).map(([text]) => text);
    const item = analysis.classic.elements.find((one) => one.element === element);
    return `${element} ${countText(item)} (${found.join(", ") || "겉에 없음"}), 이 사람에게 ${groupOf(element)}${item.count ? "" : `. ${hiddenText(item)}`}`;
  }).join("\n")}
화면에도 이 개수가 그대로 나온다. 별표(*)는 겉에는 없고 지지 속에만 있다는 뜻이다.`;
}

// 궁합과 오늘의 운세에서 한 사람의 원국과 운을 간추린다.
function personDataPrompt(person) {
  if (!person.calendarDay || !person.birthDate) return "";
  const analysis = analyzeSaju(person);
  const { classic, daewoon, sewoon } = analysis;
  return `시주: ${pillarText(analysis.pillars.hour)}
일간: ${analysis.dayMaster.stem}(${analysis.dayMaster.element}, ${analysis.dayMaster.yinyang}), 일간의 힘 ${classic.strength.label}. ${strengthText(analysis)}
${letterCountPrompt(analysis)}
용신: ${godsText(classic.gods)}
들어오는 오행의 판정: ${verdictPrompt(analysis).replaceAll("\n", ", ")}
${tenGodSummaryPrompt(analysis)}
대운: ${daewoon.cycles.map((cycle) => `${cycle.ageText}${cycle.isCurrent ? "(현재)" : ""} ${cycle.pillar} ${periodText(analysis, cycle.pillar)}, ${flowText(analysis, parsePillar(cycle.pillar))}`).join(" / ")}
세운: ${sewoon.slice(0, 5).map((year) => `${year.year}년 ${year.pillar} ${periodText(analysis, year.pillar)}, ${flowText(analysis, parsePillar(year.pillar))}`).join(" / ")}`;
}

function buildGptPrompt(analysis) {
  return `너는 100년 경력의 명리학 상담가이자 사주풀이 전문가다.
고전 명리의 용어를 이해하기 쉽게 풀어 쓰되, 아래에 제공된 계산값을 벗어나 새로운 만세력 값이나 없는 데이터를 만들어내면 안 된다.

작업 목표:
아래 사주 계산 결과를 바탕으로 전문 상담 문서처럼 읽히는 한국어 장문 사주 리포트를 작성한다.

${buildReportOutputInstructions("사주 리포트")}

해석 규칙:
- 계산값에 근거해서만 해석하고, 없는 데이터를 지어내지 말 것.
- [글자 수], [일간의 힘과 용신], [앱의 풀이 판단]의 값을 그대로 따르고 바꾸지 말 것. 오행을 %나 점수로 바꿔 말하지 말고, 용신은 기준마다 이유와 함께 말할 것. 이유와 생활 조언을 덧붙여 자세히 풀어 쓸 것.
- 출생시간이 미상이어도 답변을 회피하지 말 것. 시주가 없어 정확도가 제한된다고 밝힌 뒤, 제공된 연주/월주/일주와 오행/십성/대운/세운 기준으로 가능한 범위에서 최대한 구체적으로 해석할 것.
- 어린 시절, 성향, 건강/컨디션, 금전운, 직업운, 사업운, 배우자/관계운, 자식운, 대운/세운, 조심할 시기, 운이 트이는 시기를 충분히 길게 풀어쓸 것.
- [인생 흐름]이 있으면 지나온 때, 지금, 앞으로를 나이 순서대로 짚을 것. 구간의 흐름을 먼저 말하고 거기 적힌 나이만 콕 집어 짚고 그 나이에 맞는 이야기로 풀되, 지난 일은 어떤 종류의 일이 일어나기 쉬운 때였는지로 말할 것.
- 사용자가 별도 질문을 입력했다면, 사주 원국/대운/세운/앱의 풀이 판단에 근거해 별도 상담 답변을 작성할 것.
- 질병 진단, 투자 확정, 합격/이직/사업 성공 보장처럼 단정적인 표현은 피하고 참고용으로 쓸 것.
- 사주 용어를 쓸 때는 괄호나 짧은 문장으로 의미를 풀어 설명할 것.

[입력]
이름: ${analysis.input.name}
생년월일: ${analysis.input.birthDate} (${analysis.input.calendar})
출생시간: ${analysis.input.birthTime}
성별: ${analysis.input.gender}
궁금한 점: ${analysis.input.question || "없음"}

[만세력]
양력: ${analysis.calendarDay.date}
음력: ${analysis.calendarDay.lunar_year}-${lunarMonthText(analysis.calendarDay)}-${analysis.calendarDay.lunar_day}
연주: ${pillarText(analysis.pillars.year)}
월주: ${pillarText(analysis.pillars.month)}
일주: ${pillarText(analysis.pillars.day)}
시주: ${pillarText(analysis.pillars.hour)}
일간: ${analysis.dayMaster.stem}(${analysis.dayMaster.element}, ${analysis.dayMaster.yinyang})
절기 기준: ${analysis.solarTermNote}

${letterCountPrompt(analysis)}

${tenGodSummaryPrompt(analysis)}

[지장간] 맨 앞이 그 지지의 중심 글자
${analysis.hiddenStemReport.map((row) => `${row.label} ${row.branch}: ${row.hidden.map((item) => `${item.stem}/${item.tenGod}`).join(", ")}`).join("\n")}

${buildReadingPrompt(analysis)}

[일간의 힘과 용신]
일간의 힘: ${analysis.classic.strength.label}. ${strengthText(analysis)}
용신: ${godsText(analysis.classic.gods)}
들어오는 오행의 판정:
${verdictPrompt(analysis)}
격국 후보: ${analysis.pattern.name} - ${analysis.pattern.reason}

[대운]
${analysis.daewoon.note}
${analysis.daewoon.cycles.map((cycle) => `${cycle.ageText}${cycle.isCurrent ? "(현재)" : ""}: ${cycle.pillar} - ${periodText(analysis, cycle.pillar)}, ${flowText(analysis, parsePillar(cycle.pillar))}`).join("\n")}

${lifeFlowPrompt(analysis)}

[세운]
${analysis.sewoon.map((year) => `${year.year}년(만 ${year.age}세) ${year.pillar}: ${periodText(analysis, year.pillar)}, ${cautionText(analysis, parsePillar(year.pillar))}`).join("\n")}

[사용자 질문 답변 지시]
${analysis.input.question ? `질문: ${analysis.input.question}
이 질문에 대해 특정 연도 몇 개만 보지 말고, 원국의 구조, 오행과 십성의 개수, 지장간, 격국, 용신, 출생 이후 전체 대운 흐름, 현재 대운, 현재 이후 주요 세운을 종합해서 별도 섹션으로 답변하라.
출생시간이 미상이어도 답변을 회피하지 말고, 시주가 없어 정확도가 제한된다는 점을 밝힌 뒤 제공된 연주/월주/일주와 대운 전체 흐름 기준으로 가능한 범위에서 최대한 구체적으로 설명하라.
질문 주제에 맞춰 가능성, 유리한 시기, 조심할 조건, 현실적으로 확인해야 할 점, 준비하면 좋은 점, 실행 전 점검표를 포함하라.` : "사용자 질문이 없으므로 별도 질문 답변 섹션은 생략하거나 짧게 처리하라."}`;
}

function calculateHourPillar(dayStem, birthTime) {
  const hour = Number(String(birthTime).slice(0, 2));
  if (!Number.isFinite(hour)) return null;
  const branchIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12;
  const startStemByDayStem = { 갑: 0, 기: 0, 을: 2, 경: 2, 병: 4, 신: 4, 정: 6, 임: 6, 무: 8, 계: 8 };
  const stemIndex = (startStemByDayStem[dayStem] + branchIndex) % 10;
  return makePillar(stems[stemIndex][0], branches[branchIndex][0]);
}

function calculateElementScore(pillars) {
  const raw = Object.fromEntries(elementOrder.map((element) => [element, 0]));
  weightedStems(pillars).forEach(({ stem, weight }) => (raw[stemInfo(stem).element] += weight));
  const sorted = Object.entries(raw).sort((a, b) => b[1] - a[1]);
  return {
    raw: roundScores(raw),
    percent: toPercent(raw),
    strongest: { element: sorted[0][0], score: sorted[0][1] },
    weakest: { element: sorted.at(-1)[0], score: sorted.at(-1)[1] },
  };
}

function calculateTenGodScore(dayMaster, pillars) {
  const names = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];
  const raw = Object.fromEntries(names.map((name) => [name, 0]));
  weightedStems(pillars)
    .filter((item) => !item.isDayMaster)
    .forEach(({ stem, weight }) => (raw[getTenGod(dayMaster, stemInfo(stem))] += weight));
  return { raw: roundScores(raw), percent: toPercent(raw) };
}

function getTenGod(dayMaster, target) {
  const sameYinYang = dayMaster.yinyang === target.yinyang;
  if (dayMaster.element === target.element) return sameYinYang ? "비견" : "겁재";
  if (elementFeeds[dayMaster.element] === target.element) return sameYinYang ? "식신" : "상관";
  if (elementControls[dayMaster.element] === target.element) return sameYinYang ? "편재" : "정재";
  if (elementControls[target.element] === dayMaster.element) return sameYinYang ? "편관" : "정관";
  if (elementFeeds[target.element] === dayMaster.element) return sameYinYang ? "편인" : "정인";
  return "비견";
}

function getHiddenStemReport(dayMaster, pillars) {
  return Object.entries(pillars)
    .filter(([, pillar]) => pillar)
    .map(([key, pillar]) => ({
      label: { year: "연지", month: "월지", day: "일지", hour: "시지" }[key],
      branch: pillar.branch,
      hidden: branchInfo(pillar.branch).hidden.map((stem) => ({ stem, tenGod: getTenGod(dayMaster, stemInfo(stem)) })),
    }));
}

// 『자평진전』을 따른다. 월지의 본기가 비겁이면 건록월겁격이나 양인격, 아니면 천간에 드러난 지장간으로 잡고, 드러난 것이 없으면 본기로 잡는다.
// 출산 날짜 점수(naming/birth-score.js의 readPattern)와 같은 방법이다.
function determinePattern(dayMaster, pillars) {
  const { branch } = pillars.month;
  const { hidden } = branchInfo(branch);
  const godOf = (stem) => getTenGod(dayMaster, stemInfo(stem));
  const isPeer = (stem) => ["비견", "겁재"].includes(godOf(stem));
  if (isPeer(hidden[0])) {
    const name = dayMaster.yinyang === "양" && godOf(hidden[0]) === "겁재" && "자묘오유".includes(branch) ? "양인격" : "건록월겁격";
    return { name: `${name} 후보`, reason: `월지 ${branch}의 본기 ${withParticle(hidden[0], "이", "가")} 일간 ${dayMaster.stem}과 같은 기운입니다.` };
  }
  const shown = [pillars.year, pillars.month, pillars.hour].filter(Boolean).map(({ stem }) => stem);
  const shownStem = hidden.find((stem) => shown.includes(stem) && !isPeer(stem));
  const stem = shownStem ?? hidden[0], tenGod = godOf(stem);
  return { name: `${tenGod}격 후보`, reason: `월지 ${branch}의 지장간 ${withParticle(stem, "이", "가")} ${shownStem ? "천간에 드러나" : "본기라"} 일간 ${dayMaster.stem} 기준 ${withParticle(tenGod, "으로", "로")} 봅니다.` };
}

function calculateDaewoon(data, yearPillar, monthPillar, unknownTime, luckContext) {
  const gender = data.gender || "선택 안 함";
  const yearStem = stemInfo(yearPillar.stem);
  const forward = gender === "남성" ? yearStem.yinyang === "양" : gender === "여성" ? yearStem.yinyang === "음" : null;
  const directionText = forward === null ? "성별 미선택으로 순행/역행 판단 보류" : forward ? "순행" : "역행";
  const monthIndex = gapjaIndex(monthPillar.stem, monthPillar.branch);
  const start = forward === null ? null : calculateDaewoonStart(data.calendarDay, forward);
  const monthsSinceBirth = (Date.now() / 60000 - data.calendarDay.birth_minutes) / (24 * 60 * 30.4375);
  const cycles = Array.from({ length: 8 }, (_, index) => {
    const step = forward === false ? -(index + 1) : index + 1;
    const pillar = gapjaAt(monthIndex + step);
    // 대운이 시작하는 해. 태어난 달에 시작까지의 달수를 더해 구한다. 화면의 나이는 세운과 같이 그해의 만 나이로 적는다.
    const yearStart = start ? data.calendarDay.solar_year + Math.floor((Number(data.calendarDay.date.slice(5, 7)) - 1 + start.totalMonths) / 12) + index * 10 : undefined;
    const ageStart = start ? yearStart - data.calendarDay.solar_year : undefined;
    const monthsFromStart = start ? monthsSinceBirth - (start.totalMonths + index * 120) : -1;
    return {
      ageStart,
      yearStart,
      ageText: start ? `${ageStart}~${ageStart + 9}세` : `${index + 1}번째 대운`,
      isCurrent: monthsFromStart >= 0 && monthsFromStart < 120,
      pillar: pillarText(pillar),
      luck: judgePeriod(pillar, luckContext),
    };
  });
  const startText = start
    ? `대운 시작 나이: 약 ${start.years}세 ${start.months}개월. ${start.termName}까지 ${start.days}일을 3일=1년 기준으로 환산했습니다.`
    : "대운 시작 나이: 성별 미선택으로 계산 보류.";
  return {
    note: `${directionText}. ${startText} ${unknownTime ? "출생시간이 없어 낮 12시 출생으로 보고 계산했으므로 시작 시점이 두 달가량 다를 수 있습니다." : "출생 시각과 절기 시각의 차이로 계산했습니다."}`,
    cycles,
  };
}

function calculateDaewoonStart(calendarDay, forward) {
  const term = forward ? calendarDay.next_term : calendarDay.current_term;
  if (!term) return null;
  const exactDays = Math.abs(term.minutes - calendarDay.birth_minutes) / (24 * 60);
  const totalMonths = Math.round(exactDays * 4);
  const years = Math.floor(totalMonths / 12);
  return { years, totalMonths, months: totalMonths % 12, days: Math.round(exactDays * 10) / 10, termName: term.name };
}

function calculateSewoon(data, dayMaster, pillars, luckContext) {
  const birthYear = data.calendarDay.solar_year;
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 10 }, (_, index) => {
    const year = currentYear + index;
    const pillar = yearGanji(year);
    const tenGod = getTenGod(dayMaster, stemInfo(pillar.stem));
    const clashTargets = Object.entries({ 연지: pillars.year, 월지: pillars.month, 일지: pillars.day, 시지: pillars.hour }).filter(([, item]) => item && branchClashes[item.branch] === pillar.branch);
    const signals = [`천간 ${withParticle(pillar.stem, "은", "는")} ${tenGod}`];
    if (["정관", "편관"].includes(tenGod)) signals.push("관운/직장/책임 신호");
    if (["정재", "편재"].includes(tenGod)) signals.push("재물/계약/거래 신호");
    if (["식신", "상관"].includes(tenGod)) signals.push("표현/성과/이직 검토 신호");
    if (clashTargets.length) signals.push(`${clashTargets.map(([seat, item]) => `${seat} ${item.branch}`).join(", ")}와 충: 변화 압력`);
    return { year, age: year - birthYear, pillar: `${pillar.stem}${pillar.branch}`, tenGod, signals, luck: judgePeriod(pillar, luckContext) };
  });
}

function withParticle(word, closed, open) {
  const last = (String(word).charCodeAt(String(word).length - 1) - 0xac00) % 28;
  // "로"는 받침이 없거나 ㄹ 받침일 때 쓴다.
  return `${word}${last === 0 || (open === "로" && last === 8) ? open : closed}`;
}

function parsePillar(value = "") {
  const short = formatGanjiShort(value);
  return makePillar(short.charAt(0), short.charAt(1));
}

function makePillar(stem, branch) {
  return { stem, branch };
}

function stemInfo(stem) {
  const item = stems.find(([name]) => name === stem) || stems[0];
  return { stem: item[0], element: item[1], yinyang: item[2] };
}

function branchInfo(branch) {
  const item = branches.find(([name]) => name === branch) || branches[0];
  return { branch: item[0], element: item[1], yinyang: item[2], hidden: item[3] };
}

function formatGanjiShort(value) {
  return String(value || "").split("(")[0].trim();
}

function gapjaIndex(stem, branch) {
  return Array.from({ length: 60 }, (_, index) => gapjaAt(index)).findIndex((item) => item.stem === stem && item.branch === branch);
}

function gapjaAt(index) {
  const normalized = positiveModulo(index, 60);
  return { stem: stems[normalized % 10][0], branch: branches[normalized % 12][0] };
}

function yearGanji(year) {
  return gapjaAt(year - 1984);
}

function pillarText(pillar) {
  return pillar ? `${pillar.stem}${pillar.branch}` : "미상";
}

function onlyNumber(value) {
  return String(value || "").replace(/\D/g, "");
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function lunarMonthText(day) {
  return `${day.is_leap_month ? "윤" : ""}${day.lunar_month}`;
}

// 만세력 JSON의 세차·월건은 음력 해·달 기준이라 사주 연주·월주로 쓸 수 없다(윤달은 월건이 비어 있다).
// 연주는 입춘, 월주는 12절의 시각을 기준으로 다시 정한다.
async function fetchSajuDay(date, time, calendar = "양력", isLeap = false) {
  const day = await fetchCalendarDay(date, calendar, isLeap);
  if (!day) return null;
  const terms = await loadJieTerms();
  return terms ? applySolarTermPillars(day, time, terms) : null;
}

function applySolarTermPillars(day, time, terms) {
  const birthMinutes = koreaTimeToUtcMinutes(day.date, time || "12:00");
  const current = findSolarTermPillars(birthMinutes, terms);
  if (!current) return null;

  let note = `연주는 입춘, 월주는 절기 시각을 기준으로 정했습니다. 적용된 절기는 ${current.term.name}(${formatKoreaMinutes(current.term.minutes)})입니다.`;
  if (!time) {
    const start = findSolarTermPillars(koreaTimeToUtcMinutes(day.date, "00:00"), terms);
    const end = findSolarTermPillars(koreaTimeToUtcMinutes(day.date, "23:59"), terms);
    if (start && end && start.term !== end.term) {
const yearNote = end.term.name === "입춘" ? `, 연주는 이전이면 ${pillarText(start.year)}, 이후면 ${pillarText(end.year)}` : "";
      note += ` 이날 ${formatKoreaMinutes(end.term.minutes)}에 ${end.term.name} 절기가 시작되어 출생시간에 따라 결과가 달라집니다. 월주는 이전이면 ${pillarText(start.month)}, 이후면 ${pillarText(end.month)}${yearNote}입니다. 여기서는 낮 12시로 계산했습니다.`;
    }
  }

  return {
    ...day,
    year_ganji: formatGanjiFull(current.year),
    month_ganji: formatGanjiFull(current.month),
    birth_minutes: birthMinutes,
    current_term: current.term,
    next_term: current.next,
    solar_term_note: note,
  };
}

function findSolarTermPillars(minutes, terms) {
  const nextIndex = terms.findIndex((term) => term.minutes > minutes);
  if (nextIndex < 1) return null;
  const term = terms[nextIndex - 1];
  // 소한(0)은 축월, 입춘(1)은 인월, ... 대설(11)은 자월. 소한은 아직 입춘 전이라 지난해 연주를 쓴다.
  const sajuYear = term.order === 0 ? term.year - 1 : term.year;
  const monthsFromIn = positiveModulo(term.order - 1, 12);
  return {
    term,
    next: terms[nextIndex],
    year: yearGanji(sajuYear),
    month: gapjaAt((sajuYear - 1984) * 12 + 2 + monthsFromIn),
  };
}

let jieTermsPromise;
function loadJieTerms() {
  jieTermsPromise ||= fetch("data/solar-terms.json")
    .then((response) => {
      if (!response.ok) throw new Error(`solar-terms ${response.status}`);
      return response.json();
    })
    .then(({ names, years }) =>
      Object.entries(years).flatMap(([year, moments]) => moments.map((minutes, order) => ({ year: Number(year), order, name: names[order], minutes }))),
    )
    .catch(() => {
      jieTermsPromise = undefined;
      return null;
    });
  return jieTermsPromise;
}

function koreaParts(minutes) {
  return Object.fromEntries(koreaTimeFormat.formatToParts(new Date(minutes * 60000)).map((part) => [part.type, Number(part.value)]));
}

// 한국 표준시 변경(UTC+8:30 시기)과 서머타임을 반영해 출생 시각을 절기 시각과 같은 축으로 옮긴다.
function koreaTimeToUtcMinutes(date, time) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute) / 60000;
  let minutes = wall - 540;
  for (let i = 0; i < 2; i += 1) {
    const parts = koreaParts(minutes);
    minutes += wall - Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 60000;
  }
  return minutes;
}

function formatKoreaMinutes(minutes) {
  const { year, month, day, hour, minute } = koreaParts(minutes);
  return `${year}년 ${month}월 ${day}일 ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function formatGanjiFull(pillar) {
  const stemHanja = "甲乙丙丁戊己庚辛壬癸"[stems.findIndex(([name]) => name === pillar.stem)];
  const branchHanja = "子丑寅卯辰巳午未申酉戌亥"[branches.findIndex(([name]) => name === pillar.branch)];
  return `${pillarText(pillar)}(${stemHanja}${branchHanja})`;
}

async function fetchCalendarDay(date, calendar = "양력", isLeap = false) {
  const staticDay = await fetchStaticCalendarDay(date, calendar, isLeap);
  if (staticDay) return staticDay;

  const config = window.SUPABASE_CONFIG;
  if (!config?.url || !config?.anonKey) return null;
  const [year, month, day] = String(date || "").split("-").map(Number);
  const filter =
    calendar === "음력"
      ? `lunar_year=eq.${year}&lunar_month=eq.${month}&lunar_day=eq.${day}&is_leap_month=eq.${isLeap}`
      : `date=eq.${encodeURIComponent(date)}`;
  const endpoint = `${config.url.replace(/\/$/, "")}/rest/v1/calendar_days?${filter}&select=*`;

  try {
    const response = await fetch(endpoint, {
      headers: { apikey: config.anonKey, Authorization: `Bearer ${config.anonKey}` },
    });
    if (!response.ok) return null;
    const rows = await response.json();
    return rows[0] || null;
  } catch {
    return null;
  }
}

async function fetchStaticCalendarDay(date, calendar = "양력", isLeap = false) {
  const year = Number(date?.slice(0, 4));
  if (!year) return null;

  try {
    const rows = (await Promise.all(getCalendarYearsToSearch(year, calendar).map(loadCalendarRows))).flat();
    const [inputYear, inputMonth, inputDay] = String(date || "").split("-").map(Number);
    const row =
      calendar === "음력"
        ? rows.find((item) => item.ly === inputYear && item.lm === inputMonth && item.ld === inputDay && item.leap === isLeap)
        : rows.find((item) => item.date === date);
    if (!row) return null;
    return {
      date: row.date,
      solar_year: row.sy,
      solar_month: row.sm,
      solar_day: row.sd,
      lunar_year: row.ly,
      lunar_month: row.lm,
      lunar_day: row.ld,
      is_leap_month: row.leap,
      year_ganji: row.yg,
      month_ganji: row.mg,
      day_ganji: row.dg,
      julian_day: row.jd,
      weekday: row.wd,
      source: "static-calendar-json",
    };
  } catch {
    return null;
  }
}

async function loadCalendarRows(year) {
  const response = await fetch(`data/calendar/${year}.json`);
  if (!response.ok) return [];
  return response.json();
}

function getCalendarYearsToSearch(year, calendar) {
  return calendar === "음력" ? [year - 1, year, year + 1] : [year];
}

function getBirthInfo(birthDate) {
  const year = birthDate ? Number(birthDate.slice(0, 4)) : new Date().getFullYear();
  const index = positiveModulo(year - 2020, 12);
  return { year, zodiac: animals[index], zodiacIndex: index };
}

function getSamjaeInfo(birthYear) {
  const currentYear = new Date().getFullYear();
  const zodiacIndex = getBirthInfo(`${birthYear}-01-01`).zodiacIndex;
  const groups = [
    { members: [11, 3, 7], targets: [5, 6, 7] },
    { members: [2, 6, 10], targets: [8, 9, 10] },
    { members: [5, 9, 1], targets: [11, 0, 1] },
    { members: [8, 0, 4], targets: [2, 3, 4] },
  ];
  const group = groups.find((item) => item.members.includes(zodiacIndex)) || groups[0];
  const labels = ["들삼재", "눌삼재", "날삼재"];
  const matches = [];
  for (let year = currentYear - 12; year <= currentYear + 24; year += 1) {
    const samjaeIndex = group.targets.indexOf(positiveModulo(year - 2020, 12));
    if (samjaeIndex >= 0) matches.push({ year, age: year - birthYear + 1, label: labels[samjaeIndex] });
  }
  return matches.filter((item) => item.year >= currentYear).slice(0, 6);
}

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function renderCompatibilityResult(data) {
  const prompt = buildCompatibilityPrompt(data);
  return `
    <div class="score-card"><p>${data.myName || "나"} × ${data.theirName || "상대"} 궁합</p><h4>궁합 프롬프트</h4></div>
    <div class="keyword-row">
      ${[data.relation || "관계", data.question ? "질문 포함" : "일반 궁합", data.myCalendarDay && data.theirCalendarDay ? "만세력 포함" : "입력 기반"].map((keyword) => `<span class="tag">${keyword}</span>`).join("")}
    </div>
    ${resultSection("궁합 프롬프트 안내", "두 사람의 입력 정보와 조회 가능한 만세력 값을 바탕으로 웹 GPT에 붙여넣을 궁합 리포트 프롬프트를 생성했습니다.")}
    <div class="result-section">
      <div class="prompt-head">
        <h4>웹 GPT 붙여넣기용 프롬프트</h4>
        <button class="ghost-button compact" type="button" data-action="copy-prompt"><i data-lucide="copy"></i>프롬프트 복사</button>
      </div>
      <textarea id="gptPrompt" class="prompt-box" readonly>${escapeHtml(prompt)}</textarea>
    </div>
    ${disclaimer("궁합 결과는 참고용입니다. 출생시간이 없거나 한쪽 만세력 조회가 실패한 경우에는 해당 한계를 명확히 표시하도록 프롬프트에 포함했습니다.")}
  `;
}

function buildCompatibilityPrompt(data) {
  return `너는 100년 경력의 명리학 상담가이자 궁합 상담 전문가다.
두 사람의 관계를 단정하거나 겁주는 방식이 아니라, 명리학적 신호를 바탕으로 관계의 강점, 충돌 지점, 조율 방법을 현실적으로 설명하라.

작업 목표:
아래 궁합 입력 정보를 바탕으로 전문 상담 문서처럼 읽히는 한국어 장문 궁합 리포트를 작성한다.

${buildReportOutputInstructions("궁합 리포트")}

해석 규칙:
- 제공된 입력값과 만세력 값에 근거해서만 해석하고, 없는 사주값을 지어내지 말 것.
- 출생시간이 미상이어도 답변을 회피하지 말 것. 시주가 없어 정확도가 제한된다고 밝힌 뒤, 제공된 연주/월주/일주와 관계 입력 기준으로 가능한 범위에서 최대한 구체적으로 해석할 것.
- 특정 현재 연도 몇 개만 중심으로 보지 말고, 두 사람 각각의 원국 구조와 출생 이후 생애 전체 흐름, 대운 흐름, 현재 이후 주요 시기, 관계가 쌓여온 흐름을 종합해서 해석할 것.
- 두 사람의 일간/일지, 오행 균형, 관계 유형, 대화 방식, 갈등 패턴, 장기 관계 가능성, 조율 팁을 충분히 길게 작성할 것.
- 결혼/이별/재회/성공을 확정적으로 단정하지 말고 참고용으로 표현할 것.
- 사용자가 궁금한 점을 입력했다면 별도 상담 답변 섹션에서 구체적으로 답할 것.

[관계 입력]
관계 유형: ${data.relation || "미입력"}
궁금한 점: ${data.question?.trim() || "없음"}

[나의 정보]
이름: ${data.myName || "나"}
생년월일: ${data.myBirthDate || "미입력"} (${data.myCalendar || "양력"})
출생시간: ${data.myUnknownTime === "true" || !data.myBirthTime ? "미상" : data.myBirthTime}
성별: ${data.myGender || "미입력"}
만세력: ${formatCalendarSummary(data.myCalendarDay)}
${personDataPrompt({ nickname: data.myName, birthDate: data.myBirthDate, birthTime: data.myBirthTime, unknownTime: data.myUnknownTime, calendar: data.myCalendar, gender: data.myGender, calendarDay: data.myCalendarDay })}

[상대방 정보]
이름: ${data.theirName || "상대"}
생년월일: ${data.theirBirthDate || "미입력"} (${data.theirCalendar || "양력"})
출생시간: ${data.theirUnknownTime === "true" || !data.theirBirthTime ? "미상" : data.theirBirthTime}
성별: ${data.theirGender || "미입력"}
만세력: ${formatCalendarSummary(data.theirCalendarDay)}
${personDataPrompt({ nickname: data.theirName, birthDate: data.theirBirthDate, birthTime: data.theirBirthTime, unknownTime: data.theirUnknownTime, calendar: data.theirCalendar, gender: data.theirGender, calendarDay: data.theirCalendarDay })}

[사용자 질문 답변 지시]
${data.question?.trim() ? `질문: ${data.question.trim()}
이 질문에 대해 특정 연도 몇 개만 보지 말고, 두 사람 각각의 원국 구조, 출생 이후 생애 전체 흐름, 대운 흐름, 현재 이후 주요 시기, 관계가 쌓여온 흐름을 종합해서 별도 섹션으로 답변하라.
가능성, 유리한 시기, 조심할 조건, 현실적으로 확인해야 할 점, 두 사람이 준비하면 좋은 점, 결정 전 체크리스트를 포함하라.` : "사용자 질문이 없으므로 질문 답변 섹션은 생략하거나 짧게 처리하라."}`;
}

function renderDailyResult(data) {
  const hasPreciseInput = Boolean(data.dailyBirthDate && data.dailyGender && data.calendarDay);
  const prompt = buildDailyPrompt(data, hasPreciseInput);
  const title = hasPreciseInput ? `${data.dailyName || "사용자"}님의 정밀 오늘운세` : `${data.zodiac || "간편"}띠 오늘운세`;

  return `
    <div class="score-card"><p>${title}</p><h4>${hasPreciseInput ? "사주 기반" : "띠 기반"} 프롬프트</h4></div>
    <div class="keyword-row">
      ${[hasPreciseInput ? "정밀 오늘운세" : "간편 띠 운세", data.focus || "전체", data.question ? "질문 포함" : "일반 운세"].map((keyword) => `<span class="tag">${keyword}</span>`).join("")}
    </div>
    ${resultSection(
      "입력 방식",
      hasPreciseInput
        ? "생년월일 기반 만세력 데이터와 오늘 날짜의 만세력 데이터를 함께 사용해 GPT 프롬프트를 생성했습니다."
        : "정밀 정보가 부족하므로 띠와 관심 분야 중심의 간편 운세 프롬프트를 생성했습니다.",
    )}
    <div class="result-section">
      <div class="prompt-head">
        <h4>웹 GPT 붙여넣기용 프롬프트</h4>
        <button class="ghost-button compact" type="button" data-action="copy-prompt"><i data-lucide="copy"></i>프롬프트 복사</button>
      </div>
      <textarea id="gptPrompt" class="prompt-box" readonly>${escapeHtml(prompt)}</textarea>
    </div>
    ${disclaimer("오늘의 운세는 참고용입니다. 정밀 모드는 사주 원국과 오늘 일진을 함께 보지만, 실제 선택은 현실 정보와 함께 판단하세요.")}
  `;
}

// 천을귀인: 일간마다 귀인이 되는 지지
const nobleBranches = { 갑: "축미", 무: "축미", 경: "축미", 을: "자신", 기: "자신", 병: "해유", 정: "해유", 신: "인오", 임: "사묘", 계: "사묘" };
// 하도(河圖)에서 오행에 짝지은 숫자
const elementNumbers = { 수: [1, 6], 화: [2, 7], 목: [3, 8], 금: [4, 9], 토: [5, 10] };

// 오늘 하루를 띠별 운세처럼 한마디로 부르는 말. 일진과 사주의 계산에서 나온 것만 쓰고, 앞에 있을수록 먼저 말한다.
function todaySigns(day, stem, hasOfficial, hasCostlyPeers) {
  const [upper] = day.letters;
  const welcome = (group) => day.letters.some((letter) => letter.group === group && letter.value > 0);
  const near = (seats) => seats.filter((seat) => seat === "월지" || seat === "일지");
  return [
    nobleBranches[stem].includes(day.branch) && { name: "귀인을 만나는 날", good: true, reason: `일간 ${stem}에게 오늘의 지지 ${withParticle(day.branch, "이", "가")} 천을귀인입니다. 전통에서 도와주는 사람이 나타난다고 보는 글자입니다.` },
    welcome("재성") && { name: "재물이 드는 날", good: true, reason: "오늘 재성, 곧 돈의 기운이 반갑게 들어옵니다." },
    welcome("관성") && { name: "일이 인정받는 날", good: true, reason: "오늘 관성, 곧 직책과 책임의 기운이 반갑게 들어옵니다." },
    welcome("식상") && { name: "재주가 빛나는 날", good: true, reason: "오늘 식상, 곧 재능과 표현의 기운이 반갑게 들어옵니다." },
    welcome("인성") && { name: "배움이 붙는 날", good: true, reason: "오늘 인성, 곧 배움과 문서의 기운이 반갑게 들어옵니다." },
    welcome("비겁") && { name: "내 편이 늘어나는 날", good: true, reason: "오늘 비겁, 곧 나와 동료의 기운이 반갑게 들어옵니다." },
    near(day.unions).length > 0 && { name: "사람과 잘 맞는 날", good: true, reason: `오늘의 지지 ${withParticle(day.branch, "이", "가")} ${near(day.unions).join(", ")}와 육합으로 어울립니다.` },
    upper.tenGod === "겁재" && hasCostlyPeers && { name: "지갑을 닫을 날", good: false, reason: "오늘 천간이 겁재입니다. 전통에서 사람 때문에 돈이 나간다고 보는 기운입니다." },
    upper.tenGod === "상관" && hasOfficial && { name: "말을 아낄 날", good: false, reason: "오늘 천간이 상관이고 사주에 관성이 있습니다(상관견관). 전통에서 말이 어긋나기 쉽다고 보는 기운입니다." },
    near(day.clashes).length > 0 && { name: "일정이 흔들리는 날", good: false, reason: `오늘의 지지 ${withParticle(day.branch, "이", "가")} ${near(day.clashes).join(", ")}와 충으로 부딪힙니다.` },
    day.letters.every(({ value }) => value < 0) && { name: "무리하지 말 날", good: false, reason: "오늘의 두 글자가 모두 이 사주에 부담스러운 기운입니다." },
  ].filter(Boolean);
}

// 반가운 용신 가운데 오늘의 일진에 없는 것을 숫자로 채운다. 모두 들어와 있으면 먼저 꼽은 용신의 숫자를 쓴다.
function luckyNumbers(day, targets) {
  const element = targets.find((item) => day.letters.every((letter) => letter.element !== item)) || targets[0];
  return { element, numbers: elementNumbers[element], role: "용신" };
}

// 오늘, 이번 달, 올해의 기둥과 오늘의 열두 시각을 한 사람의 사주에 견준다. 오늘의 운세는 이 값만 근거로 말한다.
function analyzeToday(analysis, todayDay, now) {
  const { dayMaster, pillars, classic, needs, nameNeeds } = analysis;
  const meet = (pillar) => {
    const { letters, clashes, unions } = readPeriod(pillar, dayMaster, pillars, classic.gods);
    // levels는 앱 0.5.2까지만 쓴다. AI 자료와 시간대 고르기에는 쓰지 않는다.
    return { ...pillar, letters: letters.map((letter) => ({ ...letter, role: roleOfElement(nameNeeds, letter.element) })), clashes, unions, levels: judgePeriod(pillar, analysis).levels };
  };
  const today = [["일진", todayDay.day_ganji], ["월주", todayDay.month_ganji], ["연주", todayDay.year_ganji]].map(([label, ganji]) => ({ label, ...meet(parsePillar(ganji)) }));
  const hours = branches.map(([branch], index) => {
    const [from, to] = index ? [index * 2 - 1, index * 2 + 1] : [0, 1];
    return { from, to, isPast: now.hour >= to, isNow: now.hour >= from && now.hour < to, ...meet(calculateHourPillar(today[0].stem, String(index * 2).padStart(2, "0"))) };
  });
  // 깨어 움직이는 7시부터 23시 사이에서, 아직 지나지 않은 때만 권하거나 말린다.
  const awake = hours.filter(({ from, isPast }) => from >= 7 && !isPast);
  // 좋은 때: 두 글자가 모두 반갑고 월지·일지와 충이 없다. 조심할 때: 월지·일지와 충이거나 두 글자가 모두 부담이다.
  const near = ({ clashes }) => clashes.some((seat) => seat === "월지" || seat === "일지");
  const count = (hour, role) => hour.letters.filter((letter) => letter.role === role).length;
  const good = awake.filter((hour) => !near(hour) && hour.letters.every(({ value }) => value > 0));
  const bad = awake.filter((hour) => near(hour) || hour.letters.every(({ value }) => value < 0));
  const first = (list) => list.slice(0, 2).sort((a, b) => a.from - b.from);
  return { pillars: today, signs: todaySigns(today[0], dayMaster.stem, countGroup(analysis, "관성") > 0, peersCostMoney(analysis)), lucky: luckyNumbers(today[0], welcomeTargets(needs, classic.gods)), hours, good: first(good.sort((a, b) => count(b, "용신") - count(a, "용신"))), bad: first(bad), hasTimeLeft: awake.length > 0 };
}

function todayPrompt(today, now) {
  const names = { 일진: "오늘", 월주: "이번 달", 연주: "올해" };
  const letterText = ({ element, tenGod, group, verdict }) => `${element}, ${tenGod}(${group}), ${verdict}`;
  const meetText = ({ clashes, unions }) => [clashes.length && `${clashes.join(", ")}와 충`, unions.length && `${unions.join(", ")}와 육합`].filter(Boolean).join(", ") || "원국과 충도 육합도 없음";
  const slot = ({ from, to, stem, branch, letters }) => `${from}~${to}시(${stem}${branch}, 천간 ${letters[0].group}, 지지 ${letters[1].group})`;
  const slots = (list) => list.map(slot).join(", ") || "뚜렷한 때 없음";
  return `[오늘의 기운] 이 사람의 사주에 견준 값
${today.pillars.map((pillar) => `${names[pillar.label]} ${pillar.stem}${pillar.branch}: 천간 ${letterText(pillar.letters[0])} / 지지 ${letterText(pillar.letters[1])} / ${meetText(pillar)}`).join("\n")}
오늘을 부르는 말: ${today.signs.map(({ name, reason }) => `${name} (${reason})`).join(" / ") || "특별한 표시가 없는 고른 날"}
행운의 숫자: ${today.lucky.numbers.join(", ")} (${today.lucky.element}의 숫자)

[오늘의 시간대] 지금은 ${now.hour}시 ${now.minute}분. 7시부터 23시 사이에서 아직 지나지 않은 때만 고름
${today.hasTimeLeft ? `좋은 때: ${slots(today.good)}\n조심할 때: ${slots(today.bad)}` : "오늘 남은 시간이 없음"}`;
}

function buildDailyPrompt(data, hasPreciseInput) {
  const date = new Date();
  const todayText = new Intl.DateTimeFormat("ko-KR", { dateStyle: "full", timeZone: "Asia/Seoul" }).format(date);
  const common = `너는 100년 경력의 명리학과 생활 상담에 능한 오늘의 운세 전문가다.
아래 입력값을 바탕으로 한국어 오늘의 운세를 쓴다.

${buildReportOutputInstructions("오늘의 운세 리포트")}

해석 규칙:
- 오늘 하루만 말한다. 타고난 성격, 평생의 재물이나 직업, 대운, 지난 일, 내년 이야기는 쓰지 않는다. 그런 이야기는 사주팔자 풀이에서 따로 한다.
- 단정적인 예언, 투자/계약/건강 결과 보장, 질병 진단은 하지 않는다.

[공통 입력]
오늘 날짜: ${todayText}
관심 분야: ${data.focus || "전체"}
궁금한 점: ${data.question?.trim() || "없음"}`;

  if (!hasPreciseInput) {
    return `${common}

[간편 띠 운세 입력]
띠: ${data.zodiac || "미입력"}

[작성 지시]
- 띠 운세는 정밀 사주풀이가 아니라 간편 참고 운세임을 먼저 밝혀라.
- 오늘의 기분 흐름, 관계, 일/돈, 컨디션, 조심할 말과 행동을 짧게 풀어라.
- 사용자가 질문을 입력했다면 띠 운세 수준에서 답하되, 정밀 판단은 생년월일 기반 운세가 필요하다고 안내하라.`;
  }

  const analysis = analyzeSaju({ nickname: data.dailyName, birthDate: data.dailyBirthDate, birthTime: data.dailyBirthTime, unknownTime: data.dailyUnknownTime, calendar: data.dailyCalendar, gender: data.dailyGender, calendarDay: data.calendarDay });
  const { pillars, dayMaster, needs } = analysis;
  const now = koreaParts(Math.floor(date.getTime() / 60000));

  return `${common}

[사람]
이름: ${data.dailyName || "사용자"}
성별: ${data.dailyGender}
사주: 연주 ${pillarText(pillars.year)}, 월주 ${pillarText(pillars.month)}, 일주 ${pillarText(pillars.day)}, 시주 ${pillarText(pillars.hour)}
일간: ${dayMaster.stem}(${dayMaster.element}, ${dayMaster.yinyang}), 일간의 힘 ${analysis.classic.strength.label}
용신 ${needs.targets.join(", ")}, 희신 ${needs.helpful.join(", ") || "없음"}, 기신 ${needs.avoid.join(", ") || "없음"}
들어오는 오행의 판정: ${verdictPrompt(analysis).replaceAll("\n", ", ")}

${data.todayCalendarDay ? todayPrompt(analyzeToday(analysis, data.todayCalendarDay, now), now) : "[오늘의 기운] 오늘의 일진을 찾지 못함"}

[작성 지시]
- [오늘의 기운]과 [오늘의 시간대]의 값만 근거로 삼고 바꾸지 마라. 거기 없는 귀인, 충, 합, 숫자, 시간대는 만들지 마라.
- 순서는 오늘 한마디, 질문에 대한 답(질문이 있을 때만), 일, 재물, 사람, 건강, 시간, 오늘 할 일 하나, 오늘 하지 말 일 하나다. 일, 재물, 사람, 건강은 한두 문장씩 짧게 쓴다.
- 오늘의 일진이 중심이다. 이번 달과 올해는 오늘을 거들거나 누르는 배경으로만 한 번씩 말한다.
- 질문에는 오늘 하면 어떤지로 답하라.
- 출생시간을 몰라도 답변을 피하지 마라.`;
}

function buildReportOutputInstructions(reportType) {
  const fileName = getReportFileName();
  return `출력 형식:
1. 먼저 웹 GPT 답변 창에 사용자가 바로 읽을 수 있는 ${reportType}를 일반 답변 형태로 작성한다.
   - HTML 코드부터 보여주지 말 것.
   - 제목, 핵심 요약, 표, 상세 해석, 조언, 주의 문구를 보기 좋게 구성한다.
2. 일반 답변을 모두 작성한 뒤, 같은 내용을 담은 HTML 문서를 별도 파일로 생성한다.
   - 파일명은 반드시 ${fileName} 으로 한다.
   - HTML 파일은 요약본이 아니라 1번에서 작성한 일반 답변의 전체 내용을 빠짐없이 포함해야 한다.
   - 핵심 요약만 넣거나 일부 섹션을 생략하지 말 것.
   - 일반 답변의 모든 제목, 표, 문단, 사용자 질문 답변, 주의 문구를 HTML에도 동일한 분량으로 옮길 것.
   - 파일 생성/첨부 기능을 사용할 수 있으면 다운로드 가능한 파일로 제공한다.
   - 파일 생성 기능이 없다면 답변 맨 마지막에만 완성형 HTML 전체 코드를 하나의 html 코드블록으로 제공한다.
3. HTML 문서에는 <!doctype html>, html/head/body, 모바일 대응 CSS, 인쇄용 스타일을 포함한다.
4. HTML 문서는 일반 답변과 동일한 해석 내용을 담되, 보관/인쇄하기 좋은 리포트 레이아웃으로 만든다.
5. HTML 파일 생성 전에, 누락된 섹션이 없는지 스스로 점검하고 전체 분량이 일반 답변보다 짧아지지 않게 하라.`;
}

function getReportFileName() {
  return `saju_report_${formatTimestamp(new Date())}.html`;
}

function formatTimestamp(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

function formatCalendarSummary(day) {
  if (!day) return "만세력 조회값 없음";
  return `양력 ${day.date}, 음력 ${day.lunar_year}-${lunarMonthText(day)}-${day.lunar_day}, 연주 ${day.year_ganji || "미상"}, 월주 ${day.month_ganji || "미상"}, 일주 ${day.day_ganji || "미상"} (${day.solar_term_note})`;
}

function renderNamingResult(data) {
  const names = ["서윤", "하린", "이안", "나겸"];
  return `
    <div class="score-card"><p>${data.surname || "새"}씨 이름 후보</p><h4>${data.mood || "밝은"} 결</h4></div>
    <div class="name-grid">
      ${names.map((name) => `<div class="name-option"><b>${data.surname || ""}${name}</b><span>${data.purpose || "이름"} 후보</span></div>`).join("")}
    </div>
    ${resultSection("작명 메모", "작명은 음오행, 한자 자원오행, 발음, 획수, 가족 선호도를 함께 봐야 하므로 다음 단계에서 별도 계산 데이터로 확장합니다.")}
    ${disclaimer()}
  `;
}

function resultSection(title, body) {
  return `<div class="result-section"><h4>${title}</h4><p>${body}</p></div>`;
}

function disclaimer(text = "이 결과는 재미와 자기이해를 위한 참고용입니다. 중요한 의사결정은 현실의 정보와 전문가 조언을 함께 확인하세요.") {
  return `<div class="disclaimer">${text}</div>`;
}

function renderRecent() {
  $("#recentList").innerHTML = state.recent
    .map(
      (item) => `
        <article class="recent-item">
          <span>${item.service}</span>
          <b>${item.title}</b>
          <small>${item.time}</small>
        </article>
      `,
    )
    .join("");
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

init();
