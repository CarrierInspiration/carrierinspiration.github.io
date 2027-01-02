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
  { id: "purple", hex: "#c4a2f5" },
  { id: "cream",  hex: "#f5f3ed" }
];
const DAY_COLORS = ["cream", "yellow", "pink", "green", "blue", "orange", "purple"]; // Sunday to Saturday, as in WordKeeper
function dayColor(dateStr) {
  return DAY_COLORS[parseDateStr(dateStr).getDay()];
}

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
  if (rec.type === "custom") return describeCustom(rec, true);
  return "";
}

// ---- Custom repeats: { type: "custom", unit: "day" | "week" | "month", every: 1, ... , times: [] }
// week: weekdays [0-6]. month: by "date" with monthdays [1-31, 32 for the last day], or by "weekday" with nth ["3-4"] for the 3rd Thursday (5: the last).
// times: further start times on the same day, in minutes; the block's own start is the first.
const NTH = ["", "1st", "2nd", "3rd", "4th", "Last"];
const LAST_DAY = 32;
function ordinal(n) {
  if (n === LAST_DAY) return "last day";
  return n + (n > 3 && n < 21 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
}
function listWords(a) {
  return a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0];
}
function describeCustom(rec, short) {
  const every = rec.every || 1;
  const join = (a) => (short ? a.join(", ") : listWords(a));
  let on = "";
  if (rec.unit === "week") on = join(rec.weekdays.map((d) => (short ? DAYS_SHORT : DAYS_FULL)[d]));
  if (rec.unit === "month") {
    on = rec.by === "weekday"
      ? join(rec.nth.map((x) => `${short ? NTH[x.split("-")[0]] : NTH[x.split("-")[0]].toLowerCase()} ${(short ? DAYS_SHORT : DAYS_FULL)[x.split("-")[1]]}`))
      : join(rec.monthdays.map(ordinal));
  }
  if (short) return `${every > 1 ? `Every ${every}${{ day: "d", week: "w", month: "mo" }[rec.unit]}` : on ? "" : "Daily"}${on ? ` ${on}` : ""}`.trim();
  return `${every > 1 ? `Every ${every} ${rec.unit}s` : `Every ${rec.unit}`}${on ? ` on ${rec.unit === "month" ? "the " : ""}${on}` : ""}`;
}
function customOccurs(rec, startStr, targetStr) {
  const every = Math.max(1, Number(rec.every) || 1);
  const d = parseDateStr(targetStr);
  if (rec.unit === "week") {
    const weeks = Math.round(daysBetween(getWeekStartSunday(startStr), getWeekStartSunday(targetStr)) / 7);
    return weeks % every === 0 && rec.weekdays.includes(d.getDay());
  }
  if (rec.unit === "month") {
    const s = parseDateStr(startStr);
    if (((d.getFullYear() - s.getFullYear()) * 12 + d.getMonth() - s.getMonth()) % every !== 0) return false;
    if (rec.by === "weekday") {
      return rec.nth.includes(`${getOrdinalOfWeekday(d)}-${d.getDay()}`) || (isLastWeekdayOfMonth(d) && rec.nth.includes(`5-${d.getDay()}`));
    }
    return rec.monthdays.includes(d.getDate()) || (rec.monthdays.includes(LAST_DAY) && addDays(targetStr, 1).slice(8) === "01");
  }
  return daysBetween(startStr, targetStr) % every === 0;
}
function startTimes(block) { // every start on a day it occurs
  const rec = block.repeat;
  return [block.start].concat(rec && rec.type === "custom" && Array.isArray(rec.times) ? rec.times : []);
}
// What is drawn for each start: the block itself, and for a further time a stand-in that a drag changes until put() writes it back.
function showings(block) {
  return startTimes(block).map((start, i) => {
    if (i === 0) return block;
    return { of: block, slot: i - 1, id: block.id, title: block.title, date: block.date, color: block.color, repeat: block.repeat, alarms: block.alarms, start, end: Math.min(1440, start + block.end - block.start), was: Math.min(1440, start + block.end - block.start) - start };
  });
}
function put(shown) {
  const block = shown.of || shown;
  delete block.sample;
  if (!shown.of) return;
  block.repeat.times[shown.slot] = shown.start;
  const length = shown.end - shown.start;
  if (length !== shown.was) block.end = Math.min(1440, block.start + length); // all its times have one length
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
    case "custom":       return customOccurs(rec, block.date, targetDateStr);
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
let todos = [];       // { id, title, date or null, done }: things without a time yet
let taken = [];       // what "Establish events" already brought in, as "event:<word id>", so it never comes twice
let topView = "log";  // or "todo"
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
  todos = [];
  taken = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.logBlocks)) logBlocks = parsed.logBlocks;
    if (Array.isArray(parsed.planBlocks)) planBlocks = parsed.planBlocks;
    if (Array.isArray(parsed.todos)) todos = parsed.todos;
    if (Array.isArray(parsed.taken)) taken = parsed.taken;
    topView = parsed.topView === "todo" ? "todo" : "log";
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
      todos,
      taken,
      topView,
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
// What a save code holds. The same as wrap and count for "number-your-days" in ../app/app.js, so change them together.
function progress(o) {
  return { days: 1, logBlocks: o.logBlocks || [], planBlocks: o.planBlocks || [], todos: o.todos || [], taken: o.taken || [], planView: o.planView, splitRatio: o.splitRatio };
}
function countReal(o) {
  return (o.logBlocks || []).concat(o.planBlocks || [], o.todos || []).filter((b) => !b.sample).length;
}
function keepInApp() {
  clearTimeout(saveState._timer);
  // what is stored, not what is on this page, which may be older after a restore
  try {
    const o = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!o) return;
    SaveCode.auto(APP_ID, progress(o), countReal(o));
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
    // a to-do that got its time is a block with the same id
    todos = joinBlocks(todos, d.todos).filter((t) => !planBlocks.some((b) => String(b.id) === String(t.id)));
    taken = taken.concat((d.taken || []).filter((x) => !taken.includes(x)));
    if (!saveState()) return; // leave the code for the next try
  }
  try { localStorage.removeItem(PUT); } catch (err) {}
}
function keepCode() {
  if (!countReal({ logBlocks, planBlocks, todos })) { showToast("Nothing to save yet. Add a block first."); return; }
  if (SaveCode.inside()) {
    if (saveState()) { keepInApp(); SaveCode.go(APP_ID); }
    return;
  }
  const code = SaveCode.pack(APP_ID, progress({ logBlocks, planBlocks, todos, taken, planView, splitRatio }));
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
  if (heightPx < 40) el.classList.add("short");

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

function renderTop() {
  const todo = topView === "todo";
  const left = todos.filter((t) => !t.done).length;
  document.getElementById("topLogBtn").classList.toggle("active", !todo);
  document.getElementById("topTodoBtn").classList.toggle("active", todo);
  document.getElementById("topTodoBtn").textContent = left ? `To-Dos ${left}` : "To-Dos";
  document.getElementById("btnAddLog").textContent = todo ? "+ To-do" : "+ Log";
  document.getElementById("logScroll").style.display = todo ? "none" : "";
  document.getElementById("todoPool").style.display = todo ? "" : "none";
  if (todo) renderTodos(); else renderLogTimeline();
}

// The pool: cards run down, then into the next column, so a swipe sideways scrolls and a pull down takes a card to the plan.
function renderTodos() {
  const pool = document.getElementById("todoPool");
  const keep = pool.scrollLeft;
  pool.innerHTML = "";
  pool.classList.toggle("empty", !todos.length);
  const rank = (t) => (t.done ? "2" : "1") + (t.date || "9999");
  const list = todos.slice().sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0));
  list.forEach((t) => {
    const card = document.createElement("div");
    card.className = `todo color-${t.date ? dayColor(t.date) : "plain"}${t.done ? " done" : ""}`;
    card.dataset.id = t.id;
    const tickBox = document.createElement("button");
    tickBox.type = "button";
    tickBox.className = "todo-tick";
    tickBox.setAttribute("role", "checkbox");
    tickBox.setAttribute("aria-checked", t.done ? "true" : "false");
    tickBox.setAttribute("aria-label", `Done: ${t.title}`);
    tickBox.innerHTML = t.done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 6L19 6"/></svg>' : "";
    tickBox.addEventListener("click", () => {
      if (t.done) delete t.done; else t.done = 1;
      saveState();
      renderTop();
    });
    const words = document.createElement("div");
    words.className = "todo-words";
    const title = document.createElement("div");
    title.className = "todo-title";
    title.textContent = t.title;
    const when = document.createElement("div");
    when.className = "block-time";
    when.textContent = t.date ? formatDisplayDate(t.date) : "No day yet";
    words.appendChild(title);
    words.appendChild(when);
    card.appendChild(tickBox);
    card.appendChild(words);
    words.addEventListener("pointerdown", (e) => startTodoDrag(e, t, card));
    pool.appendChild(card);
  });
  const paste = document.createElement("button");
  paste.type = "button";
  paste.className = "todo todo-paste";
  paste.textContent = "Bring words in from WordKeeper";
  paste.addEventListener("click", openEstablish);
  pool.appendChild(paste);
  if (!list.length) {
    const hint = document.createElement("p");
    hint.className = "todo-hint";
    hint.textContent = "Things without a time yet go here. Drag one down onto your plan to give it a time.";
    pool.insertBefore(hint, paste);
  }
  pool.scrollLeft = keep;
}

function placeTodo(t, date, start) { // a to-do becomes a planned block, and keeps its id
  const block = { id: t.id, title: t.title, date, start, end: Math.min(1440, start + 60), color: dayColor(date), repeat: { type: "none" }, alarms: [10] };
  planBlocks.push(block);
  todos = todos.filter((x) => x !== t);
  return block;
}

function startTodoDrag(e, t, card) {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  e.stopPropagation();
  const scroller = document.getElementById("planScroll");
  const box = card.getBoundingClientRect();
  const x0 = e.clientX;
  const y0 = e.clientY;
  let x = x0;
  let y = y0;
  let ghost = null;
  let mark = null;
  let spot = null;
  let timer = null;
  busy = true;

  function follow() {
    ghost.style.transform = `translate(${x - x0}px, ${y - y0}px) rotate(-2deg)`;
    const r = scroller.getBoundingClientRect();
    spot = null;
    if (mark.parentNode) mark.parentNode.removeChild(mark);
    if (y < r.top || y > r.bottom) return;
    Array.from(document.querySelectorAll("#planTimeline .day-column")).forEach((col) => {
      const c = col.getBoundingClientRect();
      if (x < c.left || x > c.right || spot) return;
      const start = clamp(Math.round((((y - c.top) / HOUR_HEIGHT) * 60) / SNAP_MIN) * SNAP_MIN, 0, 1440 - 60);
      spot = { date: col.dataset.date, start };
      mark.style.top = `${(start / 60) * HOUR_HEIGHT}px`;
      mark.textContent = `${formatTime(start)} – ${formatTime(start + 60)}`;
      col.appendChild(mark);
    });
  }
  function creep() { // near the edge of the plan, its hours and days move along
    const r = scroller.getBoundingClientRect();
    if (y > r.top && y < r.bottom + 40) {
      if (y < r.top + 34) scroller.scrollTop -= 9;
      if (y > r.bottom - 34) scroller.scrollTop += 9;
      if (x > r.right - 26) scroller.scrollLeft += 7;
      if (x < r.left + 60) scroller.scrollLeft -= 7;
      follow();
    }
  }
  function onMove(ev) {
    x = ev.clientX;
    y = ev.clientY;
    if (!ghost) {
      if (Math.hypot(x - x0, y - y0) < 6) return;
      ghost = card.cloneNode(true);
      ghost.classList.add("ghost");
      ghost.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;
      document.body.appendChild(ghost);
      mark = document.createElement("div");
      mark.className = "drop-mark";
      card.classList.add("lifted");
      timer = setInterval(creep, 30);
    }
    follow();
  }
  function onUp(ev) {
    busy = false;
    clearInterval(timer);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", onUp);
    if (!ghost) {
      if (ev.type === "pointerup") openByTap("todo", t);
      return;
    }
    document.body.removeChild(ghost);
    if (mark.parentNode) mark.parentNode.removeChild(mark);
    card.classList.remove("lifted");
    if (ev.type !== "pointerup" || !spot) return;
    const block = placeTodo(t, spot.date, spot.start);
    saveState();
    renderAll();
    showToast(`${t.title}: ${formatDisplayDate(block.date)}, ${formatTime(block.start)}`);
  }
  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerup", onUp);
  document.addEventListener("pointercancel", onUp);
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
      .forEach((b) => showings(b).forEach((s) => col.appendChild(createBlockEl(s, "plan", selectedDate))));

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
        .forEach((b) => showings(b).forEach((s) => col.appendChild(createBlockEl(s, "plan", dStr))));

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
  renderTop();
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
      put(block);
      saveState();
      showToast(`${block.title}: ${formatTime(block.start)} – ${formatTime(block.end)}`);
      renderAll();
    } else if (ev.type === "pointerup") {
      openByTap(listType, block.of || block);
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
      if (ev.type === "pointerup") openByTap(listType, block.of || block, displayDateStr);
      return;
    }

    put(block);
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

      startTimes(block).forEach((start) => block.alarms.forEach((offsetMin) => {
        const triggerDate = new Date(parseDateStr(checkDate).getTime() + (start - offsetMin) * 60000);
        if (toDateStr(triggerDate) === todayStr && (triggerDate.getHours() * 60 + triggerDate.getMinutes()) === nowMins) {
          const key = `${block.id}|${checkDate}|${start}|${offsetMin}`;
          if (firedAlarmKeys.has(key)) return;
          firedAlarmKeys.add(key);

          const label = offsetMin === 0 ? "Starting now" : `In ${offsetMin >= 60 ? (offsetMin / 60) + "h" : offsetMin + " min"}`;
          showToast(`🔔 ${block.title} — ${label} (${formatTime(start)})`, 5500);
          playChime();

          try {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("Number Your Days", { body: `${block.title} — ${label} (${formatTime(start)})` });
            }
          } catch (err) {
            // Ignore Notification errors inside restricted previews
          }
        }
      }));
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
let modalState = { listType: "log", editingId: null, selectedColor: "orange", alarms: [], times: [], custom: null, month: null };

// Times can be set to 5 minutes. A time in between, such as one from WordKeeper, gets a line of its own.
function setTime(select, mins) {
  if (!select.querySelector(`option[value="${mins}"]`)) {
    const o = document.createElement("option");
    o.value = mins;
    o.textContent = formatTime(mins);
    select.insertBefore(o, Array.from(select.options).find((x) => Number(x.value) > mins) || null);
  }
  select.value = mins;
}

function populateModalSelects() {
  const startSel = document.getElementById("inputStart");
  const endSel = document.getElementById("inputEnd");
  let startOpts = "";
  let endOpts = "";
  for (let m = 0; m <= 1440; m += 5) {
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
  document.getElementById("customBox").style.display = val === "custom" ? "block" : "none";
  if (val === "custom") renderCustom();
  document.getElementById("monthlyNthBox").style.display = val === "monthly_nth" ? "block" : "none";
}

// ---- the custom repeat calendar
function freshCustom(dateStr) {
  const d = parseDateStr(dateStr);
  return { unit: "week", every: 1, weekdays: [d.getDay()], by: "date", monthdays: [d.getDate()], nth: [`${Math.min(4, getOrdinalOfWeekday(d))}-${d.getDay()}`] };
}
function formDate() {
  return document.getElementById("inputDate").value || selectedDate;
}
function readCustom() { // only what the chosen kind uses, in order; a kind with nothing chosen takes the block's own day
  const c = modalState.custom;
  const own = freshCustom(formDate());
  const some = (a, b) => (a.length ? a : b);
  const rec = { type: "custom", unit: c.unit, every: Math.max(1, Math.min(365, Math.round(Number(c.every)) || 1)) };
  if (c.unit === "week") rec.weekdays = some(c.weekdays, own.weekdays).slice().sort((a, b) => a - b);
  if (c.unit === "month") {
    rec.by = c.by;
    if (c.by === "weekday") rec.nth = some(c.nth, own.nth).slice().sort();
    else rec.monthdays = some(c.monthdays, own.monthdays).slice().sort((a, b) => a - b);
  }
  const start = Number(document.getElementById("inputStart").value);
  rec.times = modalState.times.filter((t, i, a) => t !== start && a.indexOf(t) === i).sort((a, b) => a - b);
  return rec;
}
function pick(list, value) {
  const i = list.indexOf(value);
  if (i < 0) list.push(value); else list.splice(i, 1);
  modalState.customSet = true;
  renderCustom();
}
function cell(text, on, fn, cls, label) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `cell ${cls || ""}${on ? " on" : ""}`;
  b.textContent = text;
  b.setAttribute("aria-pressed", on ? "true" : "false");
  if (label) b.setAttribute("aria-label", label);
  b.addEventListener("click", fn);
  return b;
}
function row(parent, cells, cls) {
  const r = document.createElement("div");
  r.className = `cells ${cls || ""}`;
  cells.forEach((c) => r.appendChild(c));
  parent.appendChild(r);
}
function head(text) {
  const s = document.createElement("span");
  s.className = "cell-head";
  s.textContent = text;
  return s;
}
function renderCustom() {
  const c = modalState.custom;
  [["day", "customDaily"], ["week", "customWeekly"], ["month", "customMonthly"]].forEach((x) => document.getElementById(x[1]).classList.toggle("active", c.unit === x[0]));
  document.getElementById("customUnit").textContent = c.unit + (Number(c.every) > 1 ? "s" : "");
  const days = document.getElementById("customDays");
  days.innerHTML = "";
  if (c.unit === "week") {
    row(days, DAYS_TWO.map((d, i) => cell(d, c.weekdays.includes(i), () => pick(c.weekdays, i), `day-${i}`, DAYS_FULL[i])));
  }
  if (c.unit === "month") {
    const by = document.createElement("div");
    by.className = "segmented";
    [["date", "By date"], ["weekday", "By weekday"]].forEach((x) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = x[1];
      if (c.by === x[0]) b.className = "active";
      b.addEventListener("click", () => { c.by = x[0]; renderCustom(); });
      by.appendChild(b);
    });
    days.appendChild(by);
    if (c.by === "date") {
      for (let d = 1; d <= 31; d += 7) {
        const cells = [];
        for (let i = d; i < d + 7 && i <= 31; i++) cells.push(cell(i, c.monthdays.includes(i), () => pick(c.monthdays, i)));
        if (d === 29) cells.push(cell("Last day", c.monthdays.includes(LAST_DAY), () => pick(c.monthdays, LAST_DAY), "wide"));
        row(days, cells);
      }
    } else {
      row(days, [head("")].concat(DAYS_TWO.map(head)));
      for (let n = 1; n <= 5; n++) {
        row(days, [head(NTH[n])].concat(DAYS_TWO.map((d, i) => cell("", c.nth.includes(`${n}-${i}`), () => pick(c.nth, `${n}-${i}`), `day-${i}`, `${NTH[n]} ${DAYS_FULL[i]}`))));
      }
    }
  }
  const times = document.getElementById("customTimes");
  times.innerHTML = "";
  modalState.times.forEach((t, i) => {
    const r = document.createElement("div");
    r.className = "alarm-item";
    const s = document.createElement("select");
    s.innerHTML = document.getElementById("inputStart").innerHTML;
    s.setAttribute("aria-label", "Another time of the day");
    setTime(s, t);
    s.addEventListener("change", () => { modalState.times[i] = Number(s.value); preview(); });
    const x = document.createElement("button");
    x.type = "button";
    x.className = "btn-remove-alarm";
    x.textContent = "×";
    x.setAttribute("aria-label", "Remove this time");
    x.addEventListener("click", () => { modalState.times.splice(i, 1); renderCustom(); });
    r.appendChild(s);
    r.appendChild(x);
    times.appendChild(r);
  });
  preview();
}
// In words, and as a month with the chosen days filled in
function preview() {
  const rec = readCustom();
  const start = Number(document.getElementById("inputStart").value);
  document.getElementById("customWords").textContent = `${describeCustom(rec)}, at ${listWords([start].concat(rec.times).sort((a, b) => a - b).map(formatTime))}.`;
  const date = formDate();
  const m = modalState.month || parseDateStr(date);
  const cal = document.getElementById("customCal");
  document.getElementById("customMonth").textContent = `${MONTHS_FULL[m.getMonth()]} ${m.getFullYear()}`;
  cal.innerHTML = "";
  row(cal, DAYS_TWO.map(head));
  const first = new Date(m.getFullYear(), m.getMonth(), 1);
  const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  for (let i = -first.getDay(); i < days; i += 7) {
    const cells = [];
    for (let k = i; k < i + 7; k++) {
      const s = head(k >= 0 && k < days ? k + 1 : "");
      if (k >= 0 && k < days && doesBlockOccurOnDate({ date, repeat: rec }, toDateStr(new Date(m.getFullYear(), m.getMonth(), k + 1)))) s.className += ` hit day-${k - i}`;
      cells.push(s);
    }
    row(cal, cells);
  }
}
function turnMonth(by) {
  const m = modalState.month || parseDateStr(formDate());
  modalState.month = new Date(m.getFullYear(), m.getMonth() + by, 1);
  preview();
}
[["day", "customDaily"], ["week", "customWeekly"], ["month", "customMonthly"]].forEach((x) => document.getElementById(x[1]).addEventListener("click", () => { modalState.custom.unit = x[0]; renderCustom(); }));
document.getElementById("customEvery").addEventListener("input", (e) => {
  modalState.custom.every = e.target.value;
  document.getElementById("customUnit").textContent = modalState.custom.unit + (Number(e.target.value) > 1 ? "s" : "");
  preview();
});
document.getElementById("btnCustomTime").addEventListener("click", () => {
  const all = [Number(document.getElementById("inputStart").value)].concat(modalState.times);
  let t = Math.max.apply(null, all) + 240;
  if (t > 1425) { t = 0; while (all.includes(t)) t += 60; }
  modalState.times.push(t);
  renderCustom();
});
document.getElementById("customPrev").addEventListener("click", () => turnMonth(-1));
document.getElementById("customNext").addEventListener("click", () => turnMonth(1));
document.getElementById("inputStart").addEventListener("change", () => { if (modalState.custom) preview(); });
document.getElementById("inputDate").addEventListener("change", () => {
  modalState.month = null;
  if (modalState.custom && !modalState.customSet) { const u = modalState.custom; modalState.custom = Object.assign(freshCustom(formDate()), { unit: u.unit, every: u.every }); }
  if (modalState.custom) renderCustom();
});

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

// The phone sends a click right after the finger lifts, at the same spot, where the form now stands.
let tapped = 0;
function openByTap(listType, block, dateStr) {
  tapped = Date.now();
  openModal(listType, block, dateStr);
}
document.addEventListener("click", (e) => {
  if (Date.now() - tapped > 350) return;
  tapped = 0;
  e.preventDefault();
  e.stopPropagation();
}, true);

function openModal(listType, block = null, defaultDate = selectedDate, defaultStart = null) {
  modalState.listType = listType;
  modalState.editingId = block ? block.id : null;
  modalState.selectedColor = block ? block.color : (listType === "log" ? "green" : "orange");
  modalState.alarms = block && Array.isArray(block.alarms) ? [...block.alarms] : (listType === "plan" && !block ? [10] : []);

  const kind = { log: "Log Note", plan: "Planned Block", todo: "To-Do" }[listType];
  document.getElementById("modalTitle").textContent = `${block ? "Edit" : "New"} ${kind}`;

  document.getElementById("inputTitle").value = block ? block.title : "";
  const dateStr = block ? block.date : listType === "todo" ? "" : defaultDate;
  document.getElementById("inputDate").value = dateStr || "";
  document.getElementById("inputDate").required = listType !== "todo";

  const now = new Date();
  const fallbackStart = Math.min(23 * 60, Math.round((now.getHours() * 60 + now.getMinutes()) / SNAP_MIN) * SNAP_MIN);
  const timed = block && listType !== "todo";
  const startVal = timed ? block.start : clamp(defaultStart !== null ? defaultStart : fallbackStart, 0, 1425);
  const endVal = timed ? block.end : clamp(startVal + 60, startVal + SNAP_MIN, 1440);

  setTime(document.getElementById("inputStart"), startVal);
  setTime(document.getElementById("inputEnd"), endVal);

  const isPlan = listType === "plan";
  document.getElementById("repeatSection").style.display = isPlan ? "block" : "none";
  document.getElementById("alarmsSection").style.display = isPlan ? "block" : "none";
  const isTodo = listType === "todo";
  document.getElementById("timeSection").style.display = isTodo ? "none" : "";
  document.getElementById("colorSection").style.display = isTodo ? "none" : "";
  document.getElementById("todoSection").style.display = isTodo ? "" : "none";
  document.getElementById("labelDate").textContent = isTodo ? "Day, if you know it" : "Date";
  modalState.custom = null;
  modalState.times = [];
  modalState.month = null;

  if (isPlan) {
    const rec = block && block.repeat ? block.repeat : { type: "none" };
    modalState.custom = freshCustom(dateStr);
    modalState.customSet = rec.type === "custom";
    if (rec.type === "custom") {
      ["unit", "every", "by"].forEach((k) => { if (rec[k]) modalState.custom[k] = rec[k]; });
      ["weekdays", "monthdays", "nth"].forEach((k) => { if (Array.isArray(rec[k])) modalState.custom[k] = rec[k].slice(); });
      modalState.times = Array.isArray(rec.times) ? rec.times.slice() : [];
    }
    if (rec.type === "every_n_days") { // the first version's kind of custom
      modalState.custom.unit = "day";
      modalState.custom.every = Math.max(1, Number(rec.interval) || 2);
    }
    document.getElementById("customEvery").value = modalState.custom.every;
    document.getElementById("inputRepeat").value = rec.type === "every_n_days" ? "custom" : rec.type || "none";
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
  if (modalState.listType === "todo") {
    const t = todos.find((x) => x.id === modalState.editingId);
    if (t) { t.title = title; t.date = date || null; } else todos.push({ id: newId(), title, date: date || null });
    saveState();
    closeModal();
    renderAll();
    showToast(t ? "Updated!" : "Saved!");
    return;
  }
  const start = Number(document.getElementById("inputStart").value);
  let end = Number(document.getElementById("inputEnd").value);
  if (end <= start) end = Math.min(1440, start + SNAP_MIN);

  const list = modalState.listType === "log" ? logBlocks : planBlocks;

  let repeatObj = { type: "none" };
  if (modalState.listType === "plan") {
    const repType = document.getElementById("inputRepeat").value;
    repeatObj = { type: repType };
    if (repType === "custom") {
      repeatObj = readCustom();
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
  } else if (modalState.listType === "todo") {
    todos = todos.filter((t) => t.id !== modalState.editingId);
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
  if (document.getElementById("inputTitle").value.trim() && (modalState.listType === "todo" || document.getElementById("inputDate").value)) saveForm();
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

document.getElementById("btnAddLog").addEventListener("click", () => openModal(topView === "todo" ? "todo" : "log", null, selectedDate));
function showTop(view) {
  const was = topView;
  topView = view;
  saveState();
  renderTop();
  if (view === "log" && was !== "log") scrollToCurrentHour("logScroll");
}
document.getElementById("topLogBtn").addEventListener("click", () => showTop("log"));
document.getElementById("topTodoBtn").addEventListener("click", () => showTop("todo"));
document.getElementById("btnGiveTime").addEventListener("click", () => { // without dragging
  const title = document.getElementById("inputTitle").value.trim();
  if (!title) { document.getElementById("inputTitle").focus(); return; }
  let t = todos.find((x) => x.id === modalState.editingId);
  if (!t) { t = { id: newId() }; todos.push(t); }
  t.title = title;
  t.date = document.getElementById("inputDate").value || null;
  const date = t.date || (selectedDate < getTodayStr() ? getTodayStr() : selectedDate);
  const now = new Date();
  const block = placeTodo(t, date, date === getTodayStr() ? Math.min(1380, (now.getHours() + 1) * 60) : 540);
  selectedDate = date;
  saveState();
  renderAll();
  document.getElementById("planScroll").scrollTop = Math.max(0, block.start / 60 - 1) * HOUR_HEIGHT;
  openModal("plan", block);
});

// =========================================================================
// 9. ESTABLISH EVENTS: words marked in WordKeeper, brought by its transfer code
// =========================================================================
function openEstablish() {
  document.getElementById("establishBox").value = "";
  document.getElementById("establishNote").textContent = "";
  closeModal();
  document.getElementById("establishBackdrop").classList.add("open");
}
function closeEstablish() {
  document.getElementById("establishBackdrop").classList.remove("open");
  if (reread) refresh();
  renew();
}
function establish(text) {
  const note = document.getElementById("establishNote");
  const d = SaveCode.find("transfer", text);
  if (!d || !Array.isArray(d.items)) {
    note.textContent = "That isn\u2019t a whole transfer code. In WordKeeper, tap Review, then Transfer, and come back here.";
    return;
  }
  const day = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || "") && toDateStr(parseDateStr(s)) === s ? s : null);
  const n = { event: 0, todo: 0, timelog: 0 };
  let here = 0;
  let noon = 0;
  let first = null;
  const before = JSON.stringify([logBlocks, planBlocks, todos, taken]);
  d.items.forEach((x) => {
    if (!x || !Object.prototype.hasOwnProperty.call(n, x.type)) return; // another app's, or a kind this version doesn't know
    const key = `${x.type}:${x.id}`;
    if (taken.includes(key)) { here++; return; }
    const title = String(x.text || "").replace(/\s+/g, " ").trim() || "Untitled";
    const date = day(x.date);
    const hm = /^(\d\d?):(\d\d)$/.exec(x.time || "");
    const at = hm && hm[1] < 24 && hm[2] < 60 ? hm[1] * 60 + Number(hm[2]) : null;
    let as = x.type;
    const id = `wk-${x.type}-${x.id}`; // the same on every phone, so a restore doesn't double it
    if (x.type === "timelog") {
      const start = Math.min(at === null ? 720 : at, 1410);
      if (at === null) noon++;
      logBlocks.push({ id, title, date: date || getTodayStr(), start, end: start + 30, color: dayColor(date || getTodayStr()) });
    } else if (x.type === "event" && date && at !== null) {
      const start = Math.min(at, 1425);
      planBlocks.push({ id, title, date, start, end: Math.min(1440, start + 60), color: dayColor(date), repeat: { type: "none" }, alarms: [10] });
      if (!first || date < first) first = date;
    } else {
      todos.push({ id, title, date }); // an event without a time waits in the pool
      as = "todo";
    }
    n[as]++;
    taken.push(key);
  });
  const count = (c, one, many) => (c ? [`${c} ${c === 1 ? one : many}`] : []);
  const got = count(n.event, "event", "events").concat(count(n.todo, "to-do", "to-dos"), count(n.timelog, "time log", "time logs"));
  if (!got.length) {
    note.textContent = here ? "Everything in this code is already here." : "This code has no events, to-dos or time logs. Mark your words in WordKeeper first.";
    return;
  }
  if (!saveState()) {
    [logBlocks, planBlocks, todos, taken] = JSON.parse(before);
    note.textContent = "This phone did not save that. Turn off Private Browsing, or free some space.";
    return;
  }
  if (n.todo) topView = "todo"; else if (n.timelog) topView = "log";
  if (first && !planBlocks.some((b) => String(b.id).indexOf("wk-event-") === 0 && b.date === selectedDate)) selectedDate = first;
  saveState();
  closeEstablish();
  renderAll();
  showToast(`Established: ${listWords(got)}.${here ? " The rest was already here." : ""}${noon ? ` ${noon === 1 ? "A time log" : "Time logs"} without a time went to 12:00.` : ""}`, 6000);
}
document.getElementById("btnEstablish").addEventListener("click", () => {
  const box = document.getElementById("establishBox");
  if (box.value.trim()) { establish(box.value); return; }
  SaveCode.paste((text) => { box.value = text; establish(text); }, () => {
    document.getElementById("establishNote").textContent = "Hold your finger in the box, tap Paste, then tap Establish.";
    box.focus();
  });
});
document.getElementById("btnEstablishCancel").addEventListener("click", closeEstablish);
function arrive() { // WordKeeper's link ends in #establish
  if (location.hash !== "#establish") return;
  try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {}
  openEstablish();
}
window.addEventListener("hashchange", arrive);
document.getElementById("btnAddPlan").addEventListener("click", () => openModal("plan", null, selectedDate));

function scrollToCurrentHour(only) {
  const now = new Date();
  const scrollPx = Math.max(0, now.getHours() - 1.5) * HOUR_HEIGHT;
  ["logScroll", "planScroll"].forEach((id) => { if (only !== id && typeof only === "string") return; document.getElementById(id).scrollTop = scrollPx; });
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
window.addEventListener("pageshow", (e) => { if (e.persisted) { refresh(); arrive(); } });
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
arrive();
