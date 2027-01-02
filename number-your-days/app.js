// Number Your Days: the person's own app, first brought in from their file "Number Your Days.html" on January 2, 2027.
// Its plan and time log stay in this phone's own storage; nothing is sent anywhere. savecode.js is a copy of the shared save code.
// =========================================================================
// 1. REAL DATE HELPERS & SETTINGS (24-HOUR DAY: 00:00 TO 24:00, SUN–SAT)
// =========================================================================
const STORAGE_KEY = "number_your_days_v4";
const START_HOUR = 0;
const END_HOUR = 24;
const HOUR_HEIGHT = 44;
const SNAP_MIN = 15;

const DAYS_TWO = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const DAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const COLORS = [
  { id: "orange", hex: "#f7aa4c" },
  { id: "green",  hex: "#98da6b" },
  { id: "blue",   hex: "#89ccf4" },
  { id: "yellow", hex: "#f6dc58" },
  { id: "pink",   hex: "#f497c1" },
  { id: "purple", hex: "#c4a2f5" }
];

const ALARM_OPTIONS = [
  { value: 0,    label: "At start time" },
  { value: 5,    label: "5 min before" },
  { value: 10,   label: "10 min before" },
  { value: 15,   label: "15 min before" },
  { value: 30,   label: "30 min before" },
  { value: 60,   label: "1 hour before" },
  { value: 120,  label: "2 hours before" },
  { value: 1440, label: "1 day before" }
];

function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateStr(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(dateStr, delta) {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + delta);
  return toDateStr(d);
}

function daysBetween(startStr, targetStr) {
  const a = parseDateStr(startStr);
  const b = parseDateStr(targetStr);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}

function getWeekStartSunday(dateStr) {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() - d.getDay());
  return toDateStr(d);
}

function formatDisplayDate(dateStr) {
  const d = parseDateStr(dateStr);
  return `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

function formatTime(mins) {
  if (mins >= 1440) return "24:00";
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getTodayStr() {
  return toDateStr(new Date());
}

// =========================================================================
// 2. REPEAT / RECURRENCE RULES
// =========================================================================
function getOrdinalOfWeekday(date) {
  return Math.ceil(date.getDate() / 7);
}

function isLastWeekdayOfMonth(date) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7);
  return next.getMonth() !== date.getMonth();
}

function getRepeatSummary(rec) {
  if (!rec || rec.type === "none") return "";
  if (rec.type === "daily") return "Daily";
  if (rec.type === "every_2_days") return "Every 2d";
  if (rec.type === "every_3_days") return "Every 3d";
  if (rec.type === "every_n_days") return `Every ${rec.interval || 2}d`;
  if (rec.type === "weekly") return "Weekly";
  if (rec.type === "monthly_date") return "Monthly";
  if (rec.type === "monthly_nth") {
    const names = ["", "1st", "2nd", "3rd", "4th", "Last"];
    return `${names[rec.nth] || "3rd"} ${DAYS_SHORT[rec.weekday]}`;
  }
  return "";
}

function doesBlockOccurOnDate(block, targetDateStr) {
  const rec = block.repeat || { type: "none" };
  if (rec.type === "none") return block.date === targetDateStr;

  const diff = daysBetween(block.date, targetDateStr);
  if (diff < 0) return false;

  const startDate = parseDateStr(block.date);
  const targetDate = parseDateStr(targetDateStr);

  switch (rec.type) {
    case "daily":        return true;
    case "every_2_days": return diff % 2 === 0;
    case "every_3_days": return diff % 3 === 0;
    case "every_n_days": return diff % Math.max(1, Number(rec.interval) || 2) === 0;
    case "weekly":       return diff % 7 === 0;
    case "monthly_date": return targetDate.getDate() === startDate.getDate();
    case "monthly_nth": {
      if (targetDate.getDay() !== Number(rec.weekday)) return false;
      const nth = Number(rec.nth);
      return nth === 5 ? isLastWeekdayOfMonth(targetDate) : getOrdinalOfWeekday(targetDate) === nth;
    }
    default: return block.date === targetDateStr;
  }
}

// =========================================================================
// 3. STATE, AUTO-SAVE & DEFAULTS
// =========================================================================
let selectedDate = getTodayStr();
let planView = "daily";
let splitRatio = 50;
let nextId = 100;
let logBlocks = [];
let planBlocks = [];
let firedAlarmKeys = new Set();
let busy = false;      // a finger is dragging something
let lastToday = getTodayStr();

// A new block's number also holds the time, so blocks made on two phones never share one.
function newId() {
  nextId = Math.max(nextId + 1, Date.now());
  return nextId;
}

// sample: 1 marks a starter block that nobody has changed. Samples don't count as progress.
function getDefaultLogBlocks() {
  const today = getTodayStr();
  return [
    { id: 1, sample: 1, title: "Morning coffee & notes", date: today, start: 7 * 60 + 30, end: 8 * 60 + 15, color: "green" },
    { id: 2, sample: 1, title: "Read & study session",   date: today, start: 9 * 60,      end: 11 * 60 + 15, color: "blue" },
    { id: 3, sample: 1, title: "Budget check-in",        date: today, start: 13 * 60,     end: 14 * 60,      color: "orange" }
  ];
}

function getDefaultPlanBlocks() {
  const today = getTodayStr();
  const sun = getWeekStartSunday(today);
  return [
    {
      id: 10, sample: 1, title: "Morning Planning", date: today, start: 7 * 60 + 30, end: 8 * 60 + 15,
      color: "yellow", repeat: { type: "daily" }, alarms: [10, 0]
    },
    {
      id: 11, sample: 1, title: "Deep Focus", date: today, start: 9 * 60, end: 11 * 60,
      color: "green", repeat: { type: "none" }, alarms: [15]
    },
    {
      id: 12, sample: 1, title: "Strength Workout", date: today, start: 17 * 60, end: 18 * 60,
      color: "orange", repeat: { type: "every_2_days" }, alarms: [30, 5]
    },
    {
      id: 13, sample: 1, title: "Evening Reset", date: today, start: 21 * 60, end: 21 * 60 + 45,
      color: "blue", repeat: { type: "every_3_days" }, alarms: [10]
    },
    {
      id: 14, sample: 1, title: "Monthly Review", date: sun, start: 15 * 60, end: 16 * 60 + 30,
      color: "purple", repeat: { type: "monthly_nth", nth: 3, weekday: 4 }, alarms: [1440, 60]
    }
  ];
}

function loadState() {
  logBlocks = getDefaultLogBlocks();
  planBlocks = getDefaultPlanBlocks();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.logBlocks)) logBlocks = parsed.logBlocks;
    if (Array.isArray(parsed.planBlocks)) planBlocks = parsed.planBlocks;
    if (parsed.planView === "daily" || parsed.planView === "weekly") planView = parsed.planView;
    if (typeof parsed.splitRatio === "number") splitRatio = clamp(parsed.splitRatio, 20, 80);
    if (typeof parsed.nextId === "number") nextId = parsed.nextId;
  } catch (err) {
    // can't be read: keep it aside, since the next save writes over it
    try { localStorage.setItem(STORAGE_KEY + ".unreadable", localStorage.getItem(STORAGE_KEY)); } catch (e) {}
  }
}

function updateSaveBadge(text) {
  const badge = document.getElementById("saveStatus");
  if (!badge) return;
  badge.textContent = text;
  badge.classList.add("flash");
  clearTimeout(updateSaveBadge._timer);
  updateSaveBadge._timer = setTimeout(() => badge.classList.remove("flash"), 850);
}

function saveState() {
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      logBlocks,
      planBlocks,
      planView,
      splitRatio,
      nextId
    }));
    updateSaveBadge(`Saved ${timeStr}`);
    clearTimeout(saveState._timer);
    saveState._timer = setTimeout(keepInApp, 1000);
    return true;
  } catch (err) {
    updateSaveBadge("Session only");
    return false;
  }
}

// ---- the CIM App (/app/): it keeps a copy of each of the last 14 days, and its Save and Restore progress hold this app too
const APP_ID = "number-your-days";
const PUT = "cim.put." + APP_ID;
function progress() {
  return { days: 1, logBlocks, planBlocks, planView, splitRatio };
}
function countReal() {
  return logBlocks.concat(planBlocks).filter((b) => !b.sample).length;
}
function keepInApp() {
  clearTimeout(saveState._timer);
  // what is stored, not what is on this page, which may be older after a restore
  try {
    const o = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!o) return;
    const all = (o.logBlocks || []).concat(o.planBlocks || []);
    SaveCode.auto(APP_ID, { days: 1, logBlocks: o.logBlocks, planBlocks: o.planBlocks, planView: o.planView, splitRatio: o.splitRatio }, all.filter((b) => !b.sample).length);
  } catch (err) {}
}
// The same rule as "number-your-days" in ../app/app.js, so change both together: adds what is missing and takes away nothing of the person's.
// A starter block nobody changed stays only if both sides have it.
function joinBlocks(here, there) {
  if (!here) return there || [];
  const real = here.filter((b) => !b.sample);
  const have = {};
  real.forEach((b) => { have[b.id] = 1; });
  (there || []).forEach((b) => { if (!b.sample && !have[b.id]) { have[b.id] = 1; real.push(b); } });
  const both = {};
  (there || []).forEach((b) => { if (b.sample) both[b.id] = 1; });
  return real.concat(here.filter((b) => b.sample && both[b.id] && !have[b.id]));
}
// A code the CIM App left here because it couldn't put it in by itself
function intake() {
  let text = null;
  try { text = localStorage.getItem(PUT); } catch (err) {}
  if (!text) return;
  const d = SaveCode.find(APP_ID, text);
  if (d) {
    logBlocks = joinBlocks(logBlocks, d.logBlocks);
    planBlocks = joinBlocks(planBlocks, d.planBlocks);
    if (!saveState()) return; // leave the code for the next try
  }
  try { localStorage.removeItem(PUT); } catch (err) {}
}
function keepCode() {
  if (!countReal()) { showToast("Nothing to save yet. Add a block first."); return; }
  if (SaveCode.inside()) {
    if (saveState()) { keepInApp(); SaveCode.go(APP_ID); }
    return;
  }
  const code = SaveCode.pack(APP_ID, progress());
  SaveCode.copy(code, () => showToast("Copied. Now open the CIM App (the tree picture) and tap Restore progress.", 6000), () => {
    document.getElementById("codeBackdrop").classList.add("open");
    const box = document.getElementById("codeBox");
    box.value = code;
    box.focus();
    box.setSelectionRange(0, code.length);
  });
}

function applySplitRatio() {
  const logPanel = document.getElementById("logPanel");
  if (logPanel) logPanel.style.flex = `0 0 ${splitRatio}%`;
}

function showToast(msg, duration = 2200) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), duration);
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch (err) {
    // Ignore audio restrictions
  }
}

// =========================================================================
// 4. RENDERING TIMELINES (00:00 – 24:00)
// =========================================================================
function buildTimeGutter() {
  const gutter = document.createElement("div");
  gutter.className = "time-gutter";
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    const tick = document.createElement("div");
    tick.className = "time-tick";
    tick.style.top = `${(h - START_HOUR) * HOUR_HEIGHT}px`;
    const lbl = document.createElement("span");
    lbl.className = "time-label";
    lbl.textContent = `${String(h).padStart(2, "0")}:00`;
    tick.appendChild(lbl);
    gutter.appendChild(tick);
  }
  return gutter;
}

function addNowLineIfToday(col, colDateStr) {
  if (colDateStr !== getTodayStr()) return;
  const now = new Date();
  const minsNow = now.getHours() * 60 + now.getMinutes();
  const line = document.createElement("div");
  line.className = "now-line";
  line.style.top = `${(minsNow / 60) * HOUR_HEIGHT}px`;
  col.appendChild(line);
}

function createBlockEl(block, listType, displayDateStr) {
  const el = document.createElement("div");
  el.className = `block color-${block.color}`;
  el.dataset.id = block.id;
  el.dataset.type = listType;

  const topPx = (block.start / 60) * HOUR_HEIGHT;
  const heightPx = Math.max(24, ((block.end - block.start) / 60) * HOUR_HEIGHT);
  el.style.top = `${topPx}px`;
  el.style.height = `${heightPx}px`;

  const topHandle = document.createElement("div");
  topHandle.className = "handle handle-top";
  topHandle.title = "Drag to adjust start time";
  topHandle.addEventListener("pointerdown", (e) => startResize(e, block, listType, "top", el));

  const bottomHandle = document.createElement("div");
  bottomHandle.className = "handle handle-bottom";
  bottomHandle.title = "Drag to adjust end time";
  bottomHandle.addEventListener("pointerdown", (e) => startResize(e, block, listType, "bottom", el));

  const topRow = document.createElement("div");
  topRow.className = "block-top-row";

  const title = document.createElement("div");
  title.className = "block-title";
  title.textContent = block.title;
  topRow.appendChild(title);

  if (listType === "plan") {
    const badgeParts = [];
    if (block.repeat && block.repeat.type !== "none") badgeParts.push("↻");
    if (Array.isArray(block.alarms) && block.alarms.length > 0) badgeParts.push(`🔔${block.alarms.length}`);
    if (badgeParts.length > 0) {
      const badges = document.createElement("span");
      badges.className = "block-badges";
      badges.textContent = badgeParts.join(" ");
      topRow.appendChild(badges);
    }
  }

  const time = document.createElement("div");
  time.className = "block-time";
  let timeText = `${formatTime(block.start)} – ${formatTime(block.end)}`;
  if (listType === "plan" && block.repeat && block.repeat.type !== "none" && heightPx >= 36) {
    timeText += ` · ${getRepeatSummary(block.repeat)}`;
  }
  time.textContent = timeText;

  el.appendChild(topHandle);
  el.appendChild(topRow);
  if (heightPx >= 34) el.appendChild(time);
  el.appendChild(bottomHandle);

  el.addEventListener("pointerdown", (e) => {
    if (e.target.classList.contains("handle")) return;
    startMoveOrTap(e, block, listType, el, displayDateStr);
  });

  return el;
}

function renderLogTimeline() {
  const container = document.getElementById("logTimeline");
  const isToday = selectedDate === getTodayStr();
  container.innerHTML = "";
  container.appendChild(buildTimeGutter());

  const grid = document.createElement("div");
  grid.className = "grid-area";

  const col = document.createElement("div");
  col.className = "day-column" + (isToday ? " is-today" : "");
  col.dataset.date = selectedDate;
  col.addEventListener("click", (e) => handleEmptySlotClick(e, "log", selectedDate));

  addNowLineIfToday(col, selectedDate);
  logBlocks
    .filter((b) => b.date === selectedDate)
    .forEach((b) => col.appendChild(createBlockEl(b, "log", selectedDate)));

  grid.appendChild(col);
  container.appendChild(grid);
}

function renderPlanTimeline() {
  const container = document.getElementById("planTimeline");
  const weeklyHeader = document.getElementById("weeklyHeader");
  const subtitle = document.getElementById("planSubtitle");
  const todayStr = getTodayStr();
  const selObj = parseDateStr(selectedDate);

  document.getElementById("viewDailyBtn").classList.toggle("active", planView === "daily");
  document.getElementById("viewWeeklyBtn").classList.toggle("active", planView === "weekly");

  container.innerHTML = "";
  container.appendChild(buildTimeGutter());

  const grid = document.createElement("div");
  grid.className = "grid-area";

  if (planView === "daily") {
    weeklyHeader.style.display = "none";
    subtitle.textContent = `${MONTHS_FULL[selObj.getMonth()]} ${selObj.getDate()}, ${selObj.getFullYear()}`;

    const col = document.createElement("div");
    col.className = "day-column" + (selectedDate === todayStr ? " is-today" : "");
    col.dataset.date = selectedDate;
    col.addEventListener("click", (e) => handleEmptySlotClick(e, "plan", selectedDate));

    addNowLineIfToday(col, selectedDate);
    planBlocks
      .filter((b) => doesBlockOccurOnDate(b, selectedDate))
      .forEach((b) => col.appendChild(createBlockEl(b, "plan", selectedDate)));

    grid.appendChild(col);
  } else {
    const sunStr = getWeekStartSunday(selectedDate);
    const satStr = addDays(sunStr, 6);
    subtitle.textContent = `${MONTHS_FULL[selObj.getMonth()]} ${selObj.getFullYear()} · ${formatDisplayDate(sunStr)} – ${formatDisplayDate(satStr)}`;

    weeklyHeader.style.display = "flex";
    weeklyHeader.innerHTML = "";

    for (let i = 0; i < 7; i++) {
      const dStr = addDays(sunStr, i);
      const dObj = parseDateStr(dStr);
      const isToday = dStr === todayStr;

      const headCell = document.createElement("div");
      headCell.className = "weekly-header-cell" + (isToday ? " today" : "");
      headCell.innerHTML = `<span class="day-pill day-pill-${i}">${DAYS_TWO[i]}</span><span class="day-num-badge">${dObj.getDate()}</span>`;
      weeklyHeader.appendChild(headCell);

      const col = document.createElement("div");
      col.className = "day-column" + (isToday ? " is-today" : "");
      col.dataset.date = dStr;
      col.addEventListener("click", (e) => handleEmptySlotClick(e, "plan", dStr));

      addNowLineIfToday(col, dStr);
      planBlocks
        .filter((b) => doesBlockOccurOnDate(b, dStr))
        .forEach((b) => col.appendChild(createBlockEl(b, "plan", dStr)));

      grid.appendChild(col);
    }
  }

  container.appendChild(grid);
}

function updateClockAndHeader() {
  const now = new Date();
  const clockStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  document.getElementById("liveClock").textContent = clockStr;
  document.getElementById("headerDateLabel").textContent =
    `${DAYS_FULL[now.getDay()]}, ${MONTHS_SHORT[now.getMonth()]} ${now.getDate()}`;
}

function renderAll() {
  updateClockAndHeader();
  renderLogTimeline();
  renderPlanTimeline();
}

document.getElementById("planScroll").addEventListener("scroll", (e) => {
  document.getElementById("weeklyHeader").scrollLeft = e.target.scrollLeft;
});

// =========================================================================
// 5. EDGE RESIZING & MIDDLE DRAG-TO-MOVE
// =========================================================================
function startResize(e, block, listType, edge, el) {
  e.preventDefault();
  e.stopPropagation();

  const startY = e.clientY;
  const origStart = block.start;
  const origEnd = block.end;

  busy = true;
  el.classList.add("resizing");
  const timeLabel = el.querySelector(".block-time");
  let moved = false;

  function onMove(moveEvent) {
    const deltaY = moveEvent.clientY - startY;
    const deltaMins = Math.round(((deltaY / HOUR_HEIGHT) * 60) / SNAP_MIN) * SNAP_MIN;
    if (deltaMins !== 0) moved = true;

    if (edge === "top") {
      block.start = clamp(origStart + deltaMins, 0, origEnd - SNAP_MIN);
    } else {
      block.end = clamp(origEnd + deltaMins, origStart + SNAP_MIN, 1440);
    }

    el.style.top = `${(block.start / 60) * HOUR_HEIGHT}px`;
    el.style.height = `${Math.max(24, ((block.end - block.start) / 60) * HOUR_HEIGHT)}px`;
    if (timeLabel) timeLabel.textContent = `${formatTime(block.start)} – ${formatTime(block.end)}`;
  }

  function onUp(ev) {
    busy = false;
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", onUp);
    el.classList.remove("resizing");

    if (moved) {
      delete block.sample;
      saveState();
      showToast(`${block.title}: ${formatTime(block.start)} – ${formatTime(block.end)}`);
      renderAll();
    }
  }

  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerup", onUp);
  document.addEventListener("pointercancel", onUp);
}

function startMoveOrTap(e, block, listType, el, displayDateStr) {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  e.preventDefault();
  e.stopPropagation();

  const startX = e.clientX;
  const startY = e.clientY;
  const origStart = block.start;
  const duration = block.end - block.start;
  const timeLabel = el.querySelector(".block-time");

  const canSwitchDate = listType === "plan" && planView === "weekly" && (!block.repeat || block.repeat.type === "none");
  const planColumns = canSwitchDate ? Array.from(document.querySelectorAll("#planTimeline .day-column")) : [];

  busy = true;
  let dragged = false;
  let targetDate = displayDateStr;

  function clearDropHighlights() {
    planColumns.forEach((col) => col.classList.remove("drop-target"));
  }

  function onMove(moveEvent) {
    const dx = moveEvent.clientX - startX;
    const dy = moveEvent.clientY - startY;
    if (!dragged && Math.hypot(dx, dy) < 5) return;

    dragged = true;
    el.classList.add("dragging");

    const deltaMins = Math.round(((dy / HOUR_HEIGHT) * 60) / SNAP_MIN) * SNAP_MIN;
    const newStart = clamp(origStart + deltaMins, 0, 1440 - duration);
    block.start = newStart;
    block.end = newStart + duration;

    el.style.top = `${(block.start / 60) * HOUR_HEIGHT}px`;
    if (timeLabel) timeLabel.textContent = `${formatTime(block.start)} – ${formatTime(block.end)}`;

    if (canSwitchDate) {
      clearDropHighlights();
      for (const col of planColumns) {
        const rect = col.getBoundingClientRect();
        if (moveEvent.clientX >= rect.left && moveEvent.clientX <= rect.right) {
          targetDate = col.dataset.date;
          col.classList.add("drop-target");
          break;
        }
      }
    }
  }

  function onUp(ev) {
    busy = false;
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", onUp);
    el.classList.remove("dragging");
    clearDropHighlights();

    if (!dragged) {
      if (ev.type === "pointerup") openModal(listType, block, displayDateStr);
      return;
    }

    delete block.sample;
    if (canSwitchDate) block.date = targetDate;
    saveState();
    showToast(`Moved to ${formatTime(block.start)} – ${formatTime(block.end)}`);
    renderAll();
  }

  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerup", onUp);
  document.addEventListener("pointercancel", onUp);
}

// =========================================================================
// 6. ALARM CHECKER
// =========================================================================
function checkAlarms() {
  const now = new Date();
  const todayStr = toDateStr(now);
  const tomorrowStr = addDays(todayStr, 1);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  [todayStr, tomorrowStr].forEach((checkDate) => {
    planBlocks.forEach((block) => {
      if (!Array.isArray(block.alarms) || block.alarms.length === 0) return;
      if (!doesBlockOccurOnDate(block, checkDate)) return;

      block.alarms.forEach((offsetMin) => {
        const triggerDate = new Date(parseDateStr(checkDate).getTime() + (block.start - offsetMin) * 60000);
        if (toDateStr(triggerDate) === todayStr && (triggerDate.getHours() * 60 + triggerDate.getMinutes()) === nowMins) {
          const key = `${block.id}|${checkDate}|${offsetMin}`;
          if (firedAlarmKeys.has(key)) return;
          firedAlarmKeys.add(key);

          const label = offsetMin === 0 ? "Starting now" : `In ${offsetMin >= 60 ? (offsetMin / 60) + "h" : offsetMin + " min"}`;
          showToast(`🔔 ${block.title} — ${label} (${formatTime(block.start)})`, 5500);
          playChime();

          try {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("Number Your Days", { body: `${block.title} — ${label} (${formatTime(block.start)})` });
            }
          } catch (err) {
            // Ignore Notification errors inside restricted previews
          }
        }
      });
    });
  });
}

document.getElementById("btnAlerts").addEventListener("click", () => {
  try {
    if (!("Notification" in window)) {
      showToast("In-app sound & banner alerts are active!");
      playChime();
      return;
    }
    Notification.requestPermission().then((perm) => {
      showToast(perm === "granted" ? "Browser notifications enabled!" : "Using in-app banner & chime alerts.");
      playChime();
    }).catch(() => showToast("In-app banner & chime alerts are active!"));
  } catch (err) {
    showToast("In-app banner & chime alerts are active!");
  }
});

// =========================================================================
// 7. MODAL (ADD / EDIT / DELETE + REPEATS + MULTIPLE ALARMS)
// =========================================================================
let modalState = { listType: "log", editingId: null, selectedColor: "orange", alarms: [] };

function populateModalSelects() {
  const startSel = document.getElementById("inputStart");
  const endSel = document.getElementById("inputEnd");
  let startOpts = "";
  let endOpts = "";
  for (let m = 0; m <= 1440; m += SNAP_MIN) {
    if (m < 1440) startOpts += `<option value="${m}">${formatTime(m)}</option>`;
    if (m > 0) endOpts += `<option value="${m}">${formatTime(m)}</option>`;
  }
  startSel.innerHTML = startOpts;
  endSel.innerHTML = endOpts;

  const picker = document.getElementById("colorPicker");
  picker.innerHTML = "";
  COLORS.forEach((c) => {
    const sw = document.createElement("button");
    sw.type = "button";
    sw.className = "color-swatch";
    sw.style.background = c.hex;
    sw.dataset.color = c.id;
    sw.title = c.id;
    sw.addEventListener("click", () => {
      modalState.selectedColor = c.id;
      updateColorSelection();
    });
    picker.appendChild(sw);
  });
}

function updateColorSelection() {
  document.querySelectorAll(".color-swatch").forEach((sw) => {
    sw.classList.toggle("selected", sw.dataset.color === modalState.selectedColor);
  });
}

function updateRepeatSubBoxes() {
  const val = document.getElementById("inputRepeat").value;
  document.getElementById("customIntervalBox").style.display = val === "every_n_days" ? "block" : "none";
  document.getElementById("monthlyNthBox").style.display = val === "monthly_nth" ? "block" : "none";
}

function renderAlarmList() {
  const list = document.getElementById("alarmList");
  list.innerHTML = "";
  if (modalState.alarms.length === 0) {
    const empty = document.createElement("div");
    empty.style.fontSize = "12px";
    empty.style.color = "var(--muted)";
    empty.textContent = "No alarms set for this block.";
    list.appendChild(empty);
    return;
  }

  modalState.alarms.forEach((offsetVal, idx) => {
    const row = document.createElement("div");
    row.className = "alarm-item";
    const sel = document.createElement("select");
    ALARM_OPTIONS.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === offsetVal) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => { modalState.alarms[idx] = Number(sel.value); });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-remove-alarm";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", () => {
      modalState.alarms.splice(idx, 1);
      renderAlarmList();
    });

    row.appendChild(sel);
    row.appendChild(delBtn);
    list.appendChild(row);
  });
}

function openModal(listType, block = null, defaultDate = selectedDate, defaultStart = null) {
  modalState.listType = listType;
  modalState.editingId = block ? block.id : null;
  modalState.selectedColor = block ? block.color : (listType === "log" ? "green" : "orange");
  modalState.alarms = block && Array.isArray(block.alarms) ? [...block.alarms] : (listType === "plan" && !block ? [10] : []);

  document.getElementById("modalTitle").textContent = block
    ? `Edit ${listType === "log" ? "Log Note" : "Planned Block"}`
    : `New ${listType === "log" ? "Log Note" : "Planned Block"}`;

  document.getElementById("inputTitle").value = block ? block.title : "";
  const dateStr = block ? block.date : defaultDate;
  document.getElementById("inputDate").value = dateStr;

  const now = new Date();
  const fallbackStart = Math.min(23 * 60, Math.round((now.getHours() * 60 + now.getMinutes()) / SNAP_MIN) * SNAP_MIN);
  const startVal = block ? block.start : clamp(defaultStart !== null ? defaultStart : fallbackStart, 0, 1425);
  const endVal = block ? block.end : clamp(startVal + 60, startVal + SNAP_MIN, 1440);

  document.getElementById("inputStart").value = startVal;
  document.getElementById("inputEnd").value = endVal;

  const isPlan = listType === "plan";
  document.getElementById("repeatSection").style.display = isPlan ? "block" : "none";
  document.getElementById("alarmsSection").style.display = isPlan ? "block" : "none";

  if (isPlan) {
    const rec = block && block.repeat ? block.repeat : { type: "none" };
    document.getElementById("inputRepeat").value = rec.type || "none";
    document.getElementById("inputIntervalDays").value = rec.interval || 4;
    const dObj = parseDateStr(dateStr);
    document.getElementById("inputNth").value = rec.nth || Math.min(4, getOrdinalOfWeekday(dObj));
    document.getElementById("inputWeekday").value = rec.weekday !== undefined ? rec.weekday : dObj.getDay();
    updateRepeatSubBoxes();
    renderAlarmList();
  }

  document.getElementById("btnDelete").style.visibility = block ? "visible" : "hidden";
  updateColorSelection();
  document.getElementById("modalBackdrop").classList.add("open");
  setTimeout(() => document.getElementById("inputTitle").focus(), 40);
}

function closeModal() {
  document.getElementById("modalBackdrop").classList.remove("open");
  if (reread) refresh();
  renew();
}

function handleEmptySlotClick(e, listType, dateStr) {
  if (e.target !== e.currentTarget) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const offsetY = e.clientY - rect.top;
  const clickedMins = clamp(Math.floor(((offsetY / HOUR_HEIGHT) * 60) / SNAP_MIN) * SNAP_MIN, 0, 1425);
  openModal(listType, null, dateStr, clickedMins);
}

document.getElementById("inputRepeat").addEventListener("change", updateRepeatSubBoxes);
document.getElementById("btnAddAlarm").addEventListener("click", () => {
  modalState.alarms.push(15);
  renderAlarmList();
});

document.getElementById("blockForm").addEventListener("submit", (e) => {
  e.preventDefault();
  saveForm();
});

function saveForm() {
  const title = document.getElementById("inputTitle").value.trim();
  const date = document.getElementById("inputDate").value;
  const start = Number(document.getElementById("inputStart").value);
  let end = Number(document.getElementById("inputEnd").value);
  if (end <= start) end = Math.min(1440, start + SNAP_MIN);

  const list = modalState.listType === "log" ? logBlocks : planBlocks;

  let repeatObj = { type: "none" };
  if (modalState.listType === "plan") {
    const repType = document.getElementById("inputRepeat").value;
    repeatObj = { type: repType };
    if (repType === "every_n_days") {
      repeatObj.interval = Math.max(1, Number(document.getElementById("inputIntervalDays").value) || 2);
    } else if (repType === "monthly_nth") {
      repeatObj.nth = Number(document.getElementById("inputNth").value);
      repeatObj.weekday = Number(document.getElementById("inputWeekday").value);
    }
  }

  if (modalState.editingId !== null) {
    const target = list.find((b) => b.id === modalState.editingId);
    if (target) {
      delete target.sample;
      target.title = title;
      target.date = date;
      target.start = start;
      target.end = end;
      target.color = modalState.selectedColor;
      if (modalState.listType === "plan") {
        target.repeat = repeatObj;
        target.alarms = [...modalState.alarms];
      }
    }
  } else {
    const newBlock = { id: newId(), title, date, start, end, color: modalState.selectedColor };
    if (modalState.listType === "plan") {
      newBlock.repeat = repeatObj;
      newBlock.alarms = [...modalState.alarms];
    }
    list.push(newBlock);
  }

  saveState();
  closeModal();
  renderAll();
  showToast(modalState.editingId !== null ? "Updated!" : "Saved!");
}

document.getElementById("btnDelete").addEventListener("click", () => {
  if (modalState.editingId === null) return;
  if (modalState.listType === "log") {
    logBlocks = logBlocks.filter((b) => b.id !== modalState.editingId);
  } else {
    planBlocks = planBlocks.filter((b) => b.id !== modalState.editingId);
  }
  saveState();
  closeModal();
  renderAll();
  showToast("Deleted");
});

document.getElementById("btnCancel").addEventListener("click", closeModal);
// A tap beside the window saves what was typed, as in WordKeeper. Cancel leaves it out.
document.getElementById("modalBackdrop").addEventListener("click", (e) => {
  if (e.target !== e.currentTarget) return;
  if (document.getElementById("inputTitle").value.trim() && document.getElementById("inputDate").value) saveForm();
  else closeModal();
});

// Reset modal
document.getElementById("btnReset").addEventListener("click", () => {
  document.getElementById("resetBackdrop").classList.add("open");
});
document.getElementById("btnResetCancel").addEventListener("click", () => {
  document.getElementById("resetBackdrop").classList.remove("open");
});
document.getElementById("resetBackdrop").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) document.getElementById("resetBackdrop").classList.remove("open");
});
document.getElementById("btnResetConfirm").addEventListener("click", () => {
  logBlocks = getDefaultLogBlocks();
  planBlocks = getDefaultPlanBlocks();
  planView = "daily";
  splitRatio = 50;
  applySplitRatio();
  selectedDate = getTodayStr();
  nextId = 100;
  firedAlarmKeys.clear();
  saveState();
  document.getElementById("resetBackdrop").classList.remove("open");
  renderAll();
  showToast("Starter schedule restored");
});

// =========================================================================
// 8. SPLIT HANDLE, NAVIGATION & STARTUP
// =========================================================================
(function setupSplitHandle() {
  const handle = document.getElementById("splitHandle");
  const container = document.querySelector(".split-container");
  if (!handle || !container) return;

  handle.addEventListener("dblclick", () => {
    splitRatio = 50;
    applySplitRatio();
    saveState();
    showToast("Split reset to 50 / 50");
  });

  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    busy = true;
    handle.classList.add("active");
    const rect = container.getBoundingClientRect();
    const handleHeight = handle.getBoundingClientRect().height;
    const usableHeight = Math.max(100, rect.height - handleHeight);

    function onMove(moveEvent) {
      const offsetY = moveEvent.clientY - rect.top - handleHeight / 2;
      splitRatio = Math.round(clamp((offsetY / usableHeight) * 100, 20, 80) * 10) / 10;
      applySplitRatio();
    }

    function onUp(ev) {
      busy = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      handle.classList.remove("active");
      saveState();
    }

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
  });
})();

document.getElementById("btnPrevDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, planView === "weekly" ? -7 : -1);
  renderAll();
});
document.getElementById("btnNextDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, planView === "weekly" ? 7 : 1);
  renderAll();
});
document.getElementById("btnToday").addEventListener("click", () => {
  selectedDate = getTodayStr();
  renderAll();
  scrollToCurrentHour();
});

document.getElementById("viewDailyBtn").addEventListener("click", () => {
  planView = "daily";
  saveState();
  renderPlanTimeline();
});
document.getElementById("viewWeeklyBtn").addEventListener("click", () => {
  planView = "weekly";
  saveState();
  renderPlanTimeline();
});

document.getElementById("btnAddLog").addEventListener("click", () => openModal("log", null, selectedDate));
document.getElementById("btnAddPlan").addEventListener("click", () => openModal("plan", null, selectedDate));

function scrollToCurrentHour() {
  const now = new Date();
  const scrollPx = Math.max(0, now.getHours() - 1.5) * HOUR_HEIGHT;
  document.getElementById("logScroll").scrollTop = scrollPx;
  document.getElementById("planScroll").scrollTop = scrollPx;
}

document.getElementById("btnKeep").addEventListener("click", keepCode);
document.getElementById("btnCodeDone").addEventListener("click", () => document.getElementById("codeBackdrop").classList.remove("open"));
if (SaveCode.housed()) { // opened inside the CIM App, which has the save buttons; there is no back button here
  const home = document.createElement("a");
  home.className = "footer-link";
  home.href = "../app/";
  home.textContent = "All apps";
  const keep = document.getElementById("btnKeep");
  keep.parentNode.insertBefore(home, keep.parentNode.firstChild);
  keep.parentNode.removeChild(keep);
}

loadState();
intake();
applySplitRatio();
populateModalSelects();
renderAll();
scrollToCurrentHour();
let canSave = true;
try {
  localStorage.setItem(STORAGE_KEY + ".try", "1");
  localStorage.removeItem(STORAGE_KEY + ".try");
} catch (err) {
  canSave = false;
}
updateSaveBadge(canSave ? "Auto-save on" : "Session only");
if (!canSave) showToast("This browser isn\u2019t saving. Turn off Private Browsing, or free some space.", 7000);
keepInApp();

function isOpen() {
  return busy || !!document.querySelector(".modal-backdrop.open");
}
function tick() {
  if (busy) return;
  const t = getTodayStr(); // a new day may have started while the app stayed open
  if (t !== lastToday) {
    if (selectedDate === lastToday && !isOpen()) selectedDate = t;
    lastToday = t;
  }
  renderAll();
  checkAlarms();
}
setInterval(tick, 30000);

// Progress restored in the CIM App, or changed in another window: show it, so an older page never saves over it.
let reread = false;
function refresh() {
  if (isOpen()) { reread = true; return; }
  reread = false;
  loadState();
  applySplitRatio();
  renderAll();
}
window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) refresh(); });
window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
window.addEventListener("pagehide", keepInApp);

let newer = false; // a newer version of the app is on the phone
function renew() {
  if (newer && !isOpen()) { newer = false; location.reload(); }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { keepInApp(); return; }
  tick();
  renew();
});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ("serviceWorker" in navigator) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { newer = true; renew(); });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
