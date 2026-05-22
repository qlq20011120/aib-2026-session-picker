const DATA_URL = "./public/data/sessions.json";
const FAVORITES_KEY = "aib2026.sessionPicker.favorites";
const WORK_DAY_START = "08:00";
const WORK_DAY_END = "18:30";

const state = {
  sessions: [],
  filtered: [],
  favorites: new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]")),
  selectedDate: "",
  search: "",
  type: "All",
  track: "All",
  favoritesOnly: false
};

const els = {
  search: document.querySelector("#search"),
  type: document.querySelector("#type-filter"),
  track: document.querySelector("#track-filter"),
  favoritesOnly: document.querySelector("#favorites-only"),
  dayTabs: document.querySelector("#day-tabs"),
  calendar: document.querySelector("#calendar"),
  visibleCount: document.querySelector("#visible-count"),
  favoriteCount: document.querySelector("#favorite-count"),
  freeTimeSummary: document.querySelector("#free-time-summary"),
  modal: document.querySelector("#session-modal"),
  modalContent: document.querySelector("#modal-content"),
  modalClose: document.querySelector("#modal-close"),
  exportIcs: document.querySelector("#export-ics"),
  clearFavorites: document.querySelector("#clear-favorites")
};

async function init() {
  const response = await fetch(DATA_URL);
  state.sessions = await response.json();
  state.sessions.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  state.selectedDate = state.sessions[0]?.date || "";

  bindEvents();
  populateFilters();
  render();
}

function bindEvents() {
  els.search.addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    render();
  });
  els.type.addEventListener("change", (event) => {
    state.type = event.target.value;
    render();
  });
  els.track.addEventListener("change", (event) => {
    state.track = event.target.value;
    render();
  });
  els.favoritesOnly.addEventListener("change", (event) => {
    state.favoritesOnly = event.target.checked;
    render();
  });
  els.modalClose.addEventListener("click", () => els.modal.close());
  els.modal.addEventListener("click", (event) => {
    if (event.target === els.modal) els.modal.close();
  });
  els.exportIcs.addEventListener("click", exportFavoritesAsIcs);
  els.clearFavorites.addEventListener("click", () => {
    state.favorites.clear();
    persistFavorites();
    render();
  });
}

function populateFilters() {
  setOptions(els.type, ["All", ...unique(state.sessions.map((session) => session.type))]);
  setOptions(els.track, ["All", ...unique(state.sessions.map((session) => session.track))]);
}

function setOptions(select, values) {
  select.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
}

function render() {
  state.filtered = getFilteredSessions();
  renderDayTabs();
  renderCalendar();
  renderSummary();
}

function getFilteredSessions() {
  return state.sessions.filter((session) => {
    const haystack = [
      session.title,
      session.type,
      session.track,
      session.room,
      session.chairs,
      session.speakers,
      session.abstract
    ].join(" ").toLowerCase();
    return (
      session.date === state.selectedDate &&
      (state.type === "All" || session.type === state.type) &&
      (state.track === "All" || session.track === state.track) &&
      (!state.favoritesOnly || state.favorites.has(session.id)) &&
      (!state.search || haystack.includes(state.search))
    );
  });
}

function renderDayTabs() {
  const dates = unique(state.sessions.map((session) => session.date));
  els.dayTabs.innerHTML = dates
    .map((date) => {
      const daySessions = state.sessions.filter((session) => session.date === date);
      const picked = daySessions.filter((session) => state.favorites.has(session.id)).length;
      return `<button class="day-tab ${date === state.selectedDate ? "active" : ""}" data-date="${date}">
        <strong>${formatDateShort(date)}</strong>
        <span>${daySessions.length} sessions${picked ? `, ${picked} picked` : ""}</span>
      </button>`;
    })
    .join("");

  els.dayTabs.querySelectorAll(".day-tab").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedDate = button.dataset.date;
      render();
    });
  });
}

function renderCalendar() {
  const sessions = state.filtered;
  const rooms = unique(sessions.map((session) => session.room || "TBA"));
  const timeSlots = buildTimeSlots(sessions);
  els.calendar.style.setProperty("--room-count", Math.max(rooms.length, 1));

  if (!sessions.length) {
    els.calendar.innerHTML = `<div class="time-col"></div><div class="room-head">No sessions match these filters.</div>`;
    return;
  }

  const roomHeader = rooms.map((room) => `<div class="room-head">${escapeHtml(room)}</div>`).join("");
  const rows = timeSlots
    .map((slot) => {
      const cells = rooms
        .map((room) => {
          const matches = sessions.filter((session) => (session.room || "TBA") === room && session.startTime === slot);
          return `<div class="slot-cell">${matches.map(renderSessionBlock).join("")}</div>`;
        })
        .join("");
      return `<div class="time-col">${slot}</div>${cells}`;
    })
    .join("");

  els.calendar.innerHTML = `<div class="time-col"></div>${roomHeader}${rows}`;
  els.calendar.querySelectorAll(".session-block").forEach((block) => {
    block.addEventListener("click", () => openSession(block.dataset.id));
  });
  els.calendar.querySelectorAll(".session-pick").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFavorite(button.dataset.id);
    });
  });
}

function renderSessionBlock(session) {
  const picked = state.favorites.has(session.id);
  return `<article class="session-block" data-id="${session.id}" data-type="${escapeHtml(session.type)}">
    <button class="session-pick ${picked ? "active" : ""}" data-id="${session.id}" title="${picked ? "Remove from picked sessions" : "Pick this session"}" aria-label="${picked ? "Remove from picked sessions" : "Pick this session"}">${picked ? "✓" : "+"}</button>
    <h3 class="session-title">${escapeHtml(session.title)}</h3>
    <div class="session-meta">${escapeHtml(session.startTime)}-${escapeHtml(session.endTime)} · ${escapeHtml(session.type)}</div>
    <div class="session-meta">${escapeHtml(session.track)}</div>
  </article>`;
}

function renderSummary() {
  els.visibleCount.textContent = String(state.filtered.length);
  els.favoriteCount.textContent = String(state.favorites.size);
  const selected = state.sessions.filter((session) => session.date === state.selectedDate && state.favorites.has(session.id));
  const freeWindows = computeFreeWindows(selected, WORK_DAY_START, WORK_DAY_END);
  els.freeTimeSummary.textContent = selected.length
    ? freeWindows.map((window) => `${window.start}-${window.end}`).join(", ") || "No open windows in the planning day"
    : "Pick sessions to see free time";
}

function openSession(id) {
  const session = state.sessions.find((item) => item.id === id);
  if (!session) return;
  const picked = state.favorites.has(session.id);
  const papers = Array.isArray(session.papers) ? session.papers : [];
  els.modalContent.innerHTML = `<div class="modal-body">
    <h2>${escapeHtml(session.title)}</h2>
    <button class="icon-button" id="modal-pick">${picked ? "Picked" : "Pick"}</button>
    <dl class="detail-list">
      <dt>Date</dt><dd>${formatDateLong(session.date)}</dd>
      <dt>Time</dt><dd>${escapeHtml(session.startTime)}-${escapeHtml(session.endTime)}</dd>
      <dt>Session</dt><dd>${escapeHtml([session.sessionCode, session.sessionNumber ? `#${session.sessionNumber}` : ""].filter(Boolean).join(" · ") || "TBA")}</dd>
      <dt>Type</dt><dd>${escapeHtml(session.type)}</dd>
      <dt>Track</dt><dd>${escapeHtml(session.track)}</dd>
      <dt>Room</dt><dd>${escapeHtml(session.room || "TBA")}</dd>
      <dt>Chairs</dt><dd>${escapeHtml(session.chairs || "TBA")}</dd>
      <dt>Speakers</dt><dd>${escapeHtml(session.speakers || "TBA")}</dd>
    </dl>
    ${session.abstract ? `<p class="session-abstract">${escapeHtml(session.abstract)}</p>` : ""}
    ${papers.length ? `<div class="paper-list">
      <h3>Items</h3>
      ${papers.map((paper) => `<article class="paper-item">
        <h4>${escapeHtml(paper.title)}${paper.id ? ` <span>ID# ${escapeHtml(paper.id)}</span>` : ""}</h4>
        ${paper.people?.length ? `<p>${escapeHtml(paper.people.join("; "))}</p>` : ""}
      </article>`).join("")}
    </div>` : ""}
    <p><a class="source-link" href="${escapeHtml(session.sourceUrl)}" target="_blank" rel="noopener">Official source</a></p>
    ${session.draftVersion ? `<p class="source-note">Official draft version: ${escapeHtml(session.draftVersion)}</p>` : ""}
  </div>`;
  els.modalContent.querySelector("#modal-pick").addEventListener("click", () => {
    toggleFavorite(session.id);
    els.modal.close();
  });
  els.modal.showModal();
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  persistFavorites();
  render();
}

function persistFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...state.favorites]));
}

function buildTimeSlots(sessions) {
  const starts = unique(sessions.map((session) => session.startTime));
  return starts.length ? starts : [WORK_DAY_START];
}

function computeFreeWindows(sessions, start, end) {
  const busy = sessions
    .map((session) => ({ start: toMinutes(session.startTime), end: toMinutes(session.endTime) }))
    .sort((a, b) => a.start - b.start);
  const free = [];
  let cursor = toMinutes(start);
  for (const block of busy) {
    if (block.start > cursor) free.push({ start: toTime(cursor), end: toTime(block.start) });
    cursor = Math.max(cursor, block.end);
  }
  if (cursor < toMinutes(end)) free.push({ start: toTime(cursor), end });
  return free.filter((window) => toMinutes(window.end) - toMinutes(window.start) >= 45);
}

function exportFavoritesAsIcs() {
  const selected = state.sessions.filter((session) => state.favorites.has(session.id));
  if (!selected.length) return;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AIB 2026 Session Picker//EN",
    ...selected.flatMap((session) => [
      "BEGIN:VEVENT",
      `UID:${session.id}@aib-2026-session-picker`,
      `DTSTAMP:${formatIcsDateTime(new Date())}`,
      `DTSTART:${formatIcsLocal(session.date, session.startTime)}`,
      `DTEND:${formatIcsLocal(session.date, session.endTime)}`,
      `SUMMARY:${escapeIcs(session.title)}`,
      `LOCATION:${escapeIcs(session.room || "TBA")}`,
      `DESCRIPTION:${escapeIcs(`${session.type} | ${session.track}\\n${session.abstract || ""}\\n${session.sourceUrl}`)}`,
      "END:VEVENT"
    ]),
    "END:VCALENDAR"
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "aib-2026-picked-sessions.ics";
  link.click();
  URL.revokeObjectURL(url);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function formatDateShort(date) {
  return new Intl.DateTimeFormat("en-GB", { month: "short", day: "numeric", weekday: "short" }).format(new Date(`${date}T12:00:00`));
}

function formatDateLong(date) {
  return new Intl.DateTimeFormat("en-GB", { month: "long", day: "numeric", weekday: "long", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function formatIcsLocal(date, time) {
  return `${date.replaceAll("-", "")}T${time.replace(":", "")}00`;
}

function formatIcsDateTime(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  }[char]));
}

function escapeIcs(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

init();
