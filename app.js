// Daily Habit Tracker — all data in localStorage, nothing leaves the browser.
const KEY = "daily-habit-tracker-v1";

const $ = (id) => document.getElementById(id);

// Local date as YYYY-MM-DD (not UTC, so the streak follows the user's day).
function dateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(d, n) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}
const todayStr = () => dateStr(new Date());

let habits = [];
try { habits = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { habits = []; }
if (!Array.isArray(habits)) habits = [];
habits = habits.filter((h) => h && typeof h.name === "string").map((h) => ({
  id: h.id || String(Date.now() + Math.random()),
  name: h.name,
  icon: h.icon || "✅",
  color: h.color || "#34d399",
  days: Array.isArray(h.days) ? [...new Set(h.days)].sort() : [],
}));

function save() {
  localStorage.setItem(KEY, JSON.stringify(habits));
}

function currentStreak(days) {
  const set = new Set(days);
  let streak = 0;
  let cursor = new Date();
  // If today is not done yet, the streak still counts up to yesterday.
  if (!set.has(dateStr(cursor))) cursor = addDays(cursor, -1);
  while (set.has(dateStr(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function bestStreak(days) {
  if (!days.length) return 0;
  const sorted = [...new Set(days)].sort();
  let best = 1, run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + "T00:00:00");
    const cur = new Date(sorted[i] + "T00:00:00");
    if ((cur - prev) / 86400000 === 1) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render() {
  const today = todayStr();
  const now = new Date();
  $("todayLabel").textContent = "Today · " + now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const doneToday = habits.filter((h) => h.days.includes(today)).length;
  const totalCheckins = habits.reduce((s, h) => s + h.days.length, 0);
  const weekAgo = dateStr(addDays(now, -6));
  const weekCheckins = habits.reduce((s, h) => s + h.days.filter((d) => d >= weekAgo).length, 0);
  const longest = habits.reduce((m, h) => Math.max(m, currentStreak(h.days)), 0);

  $("statDone").textContent = doneToday + " / " + habits.length;
  $("statStreak").textContent = longest + (longest === 1 ? " day" : " days");
  $("statWeek").textContent = String(weekCheckins);
  $("statTotal").textContent = String(totalCheckins);
  $("todayNote").textContent = habits.length === 0
    ? "Add your first habit below to start a streak."
    : doneToday === habits.length
      ? "All habits done today — streaks safe. 🎉"
      : (habits.length - doneToday) + " habit" + (habits.length - doneToday === 1 ? "" : "s") + " left today.";
  $("habitCount").textContent = habits.length ? habits.length + " habit" + (habits.length === 1 ? "" : "s") : "";

  const list = $("habitList");
  list.innerHTML = habits.map((h) => {
    const done = h.days.includes(today);
    const streak = currentStreak(h.days);
    const best = bestStreak(h.days);
    const cells = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDays(now, -i);
      const ds = dateStr(d);
      const hit = h.days.includes(ds);
      cells.push(`<span class="dot${hit ? " hit" : ""}${i === 0 ? " today" : ""}" title="${ds}${hit ? " — done" : ""}">${hit ? "✓" : d.getDate()}</span>`);
    }
    return `<li class="habit" style="--habit-color:${escapeHtml(h.color)}">
      <div class="habit-top">
        <span class="habit-icon">${escapeHtml(h.icon)}</span>
        <span class="habit-name">${escapeHtml(h.name)}</span>
        <span class="streak">🔥 ${streak} day${streak === 1 ? "" : "s"}</span>
        <span class="best">best ${best}</span>
        <button class="check${done ? " done" : ""}" data-toggle="${escapeHtml(h.id)}" type="button">${done ? "✓ Done today" : "Mark done"}</button>
        <button class="del" data-del="${escapeHtml(h.id)}" title="Delete habit" aria-label="Delete habit">✕</button>
      </div>
      <div class="days">${cells.join("")}</div>
      <div class="days-label">Last 14 days — today is outlined in yellow.</div>
    </li>`;
  }).join("");
  $("emptyNote").style.display = habits.length ? "none" : "block";
}

function addHabit(name, icon, color) {
  const clean = String(name || "").trim();
  if (!clean) return;
  if (habits.some((h) => h.name.toLowerCase() === clean.toLowerCase())) return;
  habits.push({ id: String(Date.now()) + Math.random().toString(36).slice(2, 7), name: clean, icon: icon || "✅", color: color || "#34d399", days: [] });
  save();
  render();
}

$("habitForm").addEventListener("submit", (e) => {
  e.preventDefault();
  addHabit($("nameInput").value, $("iconInput").value, $("colorInput").value);
  $("nameInput").value = "";
  $("nameInput").focus();
});

document.querySelectorAll("[data-quick]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const [icon, name] = btn.dataset.quick.split("|");
    addHabit(name, icon, "#34d399");
  });
});

$("habitList").addEventListener("click", (e) => {
  const toggleBtn = e.target.closest("[data-toggle]");
  const delBtn = e.target.closest("[data-del]");
  if (toggleBtn) {
    const h = habits.find((x) => x.id === toggleBtn.dataset.toggle);
    if (!h) return;
    const today = todayStr();
    h.days = h.days.includes(today) ? h.days.filter((d) => d !== today) : [...h.days, today];
    save();
    render();
  } else if (delBtn) {
    habits = habits.filter((x) => x.id !== delBtn.dataset.del);
    save();
    render();
  }
});

render();
