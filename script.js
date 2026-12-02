/* ==========================================================
   Resting — App Dormir
   Lógica em JavaScript puro (convertida do React do Figma Make)
   ========================================================== */

/* ---------- Ícones ---------- */
const ICONS = {
  moon: '<path d="M20.3 15.2A8.5 8.5 0 0 1 8.8 3.7 8.5 8.5 0 1 0 20.3 15.2Z" />',
  home: '<path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" />',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" />',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />',
  settings:
    '<circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.8 1.8 0 0 0 .4 2l.1.1-2.8 2.8-.1-.1a1.8 1.8 0 0 0-2-.4 1.8 1.8 0 0 0-1.1 1.7V21h-4v-.1A1.8 1.8 0 0 0 8.8 19a1.8 1.8 0 0 0-2 .4l-.1.1-2.8-2.8.1-.1a1.8 1.8 0 0 0 .4-2 1.8 1.8 0 0 0-1.7-1.1H2v-4h.7a1.8 1.8 0 0 0 1.7-1.1 1.8 1.8 0 0 0-.4-2l-.1-.1 2.8-2.8.1.1a1.8 1.8 0 0 0 2 .4 1.8 1.8 0 0 0 1.1-1.7V2h4v.3A1.8 1.8 0 0 0 15 4a1.8 1.8 0 0 0 2-.4l.1-.1 2.8 2.8-.1.1a1.8 1.8 0 0 0-.4 2 1.8 1.8 0 0 0 1.7 1.1h.9v4h-.9a1.8 1.8 0 0 0-1.7 1.5Z" />',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />',
  check: '<path d="m5 12 4 4L19 6" />',
  x: '<path d="m6 6 12 12M18 6 6 18" />',
  chevron: '<path d="m9 18 6-6-6-6" />',
  sparkles:
    '<path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3ZM19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14ZM5 13l.7 1.3L7 15l-1.3.7L5 17l-.7-1.3L3 15l1.3-.7L5 13Z" />',
};

function icon(name, size = 20) {
  return (
    `<svg aria-hidden="true" fill="none" height="${size}" viewBox="0 0 24 24" width="${size}" ` +
    `stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">` +
    `${ICONS[name]}</svg>`
  );
}

/* Preenche todos os <span data-icon="..."> do HTML */
function hydrateIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 20);
  });
}

/* ---------- Dados ---------- */
const TODAY = 7;        // dia atual do calendário (7 de outubro)
const DAYS_IN_MONTH = 31;
const EMPTY_CELLS = 3;  // outubro de 2026 começa numa quinta-feira
const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

const GOALS = {
  daily: [
    { title: "Desacelerar às 22h", desc: "Preparar o corpo para descansar" },
    { title: "Evitar telas por 30 min", desc: "Reduzir estímulos antes de dormir" },
    { title: "Dormir por 8 horas", desc: "Meta principal desta noite" },
  ],
  weekly: [
    { title: "Manter 5 noites regulares", desc: "1 de 5 noites concluídas" },
    { title: "Fazer 3 pausas conscientes", desc: "0 de 3 pausas concluídas" },
    { title: "Ler antes de dormir 4 vezes", desc: "0 de 4 leituras concluídas" },
  ],
};

const ROUTINE = [
  { time: "22:15", label: "Desligar telas" },
  { time: "22:30", label: "Chá e leitura" },
  { time: "22:50", label: "Respirar" },
];

/* ---------- Estado ---------- */
const state = {
  routineDone: [true, true, false],
  selectedDay: TODAY,
  sleepDays: { 1: "good", 2: "good", 3: "bad", 4: "good", 5: "good", 6: "good" },
  goalPeriod: "daily",
  goalsDone: {
    daily: [true, true, false],
    weekly: [true, false, false],
  },
};

/* ---------- Elementos ---------- */
const $ = (selector) => document.querySelector(selector);

const els = {
  goalTabs: $("#goal-tabs"),
  goalList: $("#goal-list"),
  progressFill: $("#goal-progress-fill"),
  progressLabel: $("#goal-progress-label"),
  calendar: $("#calendar"),
  sleepQuestion: $("#sleep-question"),
  choiceGood: $("#choice-good"),
  choiceBad: $("#choice-bad"),
  routineCount: $("#routine-count"),
  routineList: $("#routine-list"),
};

/* ---------- Renderização ---------- */
function renderGoalTabs() {
  els.goalTabs.querySelectorAll(".tabs__btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.period === state.goalPeriod);
  });
}

function renderGoals() {
  const goals = GOALS[state.goalPeriod];
  const done = state.goalsDone[state.goalPeriod];

  els.goalList.innerHTML = goals
    .map(
      (goal, index) => `
        <button class="goal ${done[index] ? "is-done" : ""}" data-goal-index="${index}" data-key="goal-${index}">
          <span class="goal__check">${icon("check", 17)}</span>
          <span class="goal__text">
            <span class="goal__title">${goal.title}</span>
            <span class="goal__desc">${goal.desc}</span>
          </span>
        </button>`,
    )
    .join("");

  const total = goals.length;
  const count = done.filter(Boolean).length;
  els.progressFill.style.width = `${(count / total) * 100}%`;
  els.progressLabel.textContent = `${count}/${total} concluídos`;
}

function renderCalendar() {
  let html = WEEKDAYS.map((d) => `<span class="calendar__weekday">${d}</span>`).join("");
  html += '<span aria-hidden="true"></span>'.repeat(EMPTY_CELLS);

  for (let day = 1; day <= DAYS_IN_MONTH; day++) {
    const quality = state.sleepDays[day];
    const isFuture = day > TODAY;
    const classes = ["day"];
    if (quality === "good") classes.push("is-good");
    if (quality === "bad") classes.push("is-bad");
    if (state.selectedDay === day) classes.push("is-selected");

    const description =
      quality === "good" ? ", bom sono" : quality === "bad" ? ", sono ruim" : ", sem registro";

    html += `
      <button class="${classes.join(" ")}" data-day="${day}" data-key="day-${day}"
        aria-label="Dia ${day}${description}" ${isFuture ? "disabled" : ""}>
        ${day}
        ${day === TODAY ? '<span class="day__today"></span>' : ""}
        ${quality ? '<span class="day__quality"></span>' : ""}
      </button>`;
  }

  els.calendar.innerHTML = html;
}

function renderSleepChoice() {
  const quality = state.sleepDays[state.selectedDay];
  els.sleepQuestion.textContent = `Como foi seu sono no dia ${state.selectedDay}?`;
  els.choiceGood.classList.toggle("is-active", quality === "good");
  els.choiceBad.classList.toggle("is-active", quality === "bad");
}

function renderRoutine() {
  els.routineCount.textContent = `${state.routineDone.filter(Boolean).length} de ${ROUTINE.length}`;

  els.routineList.innerHTML = ROUTINE.map(
    (item, index) => `
      <button class="routine-item ${state.routineDone[index] ? "is-done" : ""}"
        data-routine-index="${index}" data-key="routine-${index}">
        <span class="routine-item__check">${icon("check", 14)}</span>
        <span>
          <span class="routine-item__time">${item.time}</span>
          <span class="routine-item__label">${item.label}</span>
        </span>
      </button>`,
  ).join("");
}

/* Renderiza tudo e devolve o foco ao botão que estava ativo (acessibilidade) */
function render() {
  const focusedKey = document.activeElement && document.activeElement.dataset
    ? document.activeElement.dataset.key
    : null;

  renderGoalTabs();
  renderGoals();
  renderCalendar();
  renderSleepChoice();
  renderRoutine();

  if (focusedKey) {
    const el = document.querySelector(`[data-key="${focusedKey}"]`);
    if (el) el.focus();
  }
}

/* ---------- Eventos ---------- */
els.goalTabs.addEventListener("click", (event) => {
  const btn = event.target.closest(".tabs__btn");
  if (!btn) return;
  state.goalPeriod = btn.dataset.period;
  render();
});

els.goalList.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-goal-index]");
  if (!btn) return;
  const index = Number(btn.dataset.goalIndex);
  const list = state.goalsDone[state.goalPeriod];
  list[index] = !list[index];
  render();
});

els.calendar.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-day]");
  if (!btn || btn.disabled) return;
  state.selectedDay = Number(btn.dataset.day);
  render();
});

els.choiceGood.addEventListener("click", () => {
  state.sleepDays[state.selectedDay] = "good";
  render();
});

els.choiceBad.addEventListener("click", () => {
  state.sleepDays[state.selectedDay] = "bad";
  render();
});

els.routineList.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-routine-index]");
  if (!btn) return;
  const index = Number(btn.dataset.routineIndex);
  state.routineDone[index] = !state.routineDone[index];
  render();
});

/* ---------- Início ---------- */
hydrateIcons();
render();
