// =====================================================================
// CS Quiz - one file, three roles (judge, contestant, audience).
// All shared data lives in Firebase Realtime Database under:
//   sessions/<CODE>/meta      quiz name, judge uid, timer, total
//   sessions/<CODE>/state     status, current question, deadline, revealed answer
//   sessions/<CODE>/deck      full questions WITH correct answers (judge only)
//   sessions/<CODE>/players   contestants
//   sessions/<CODE>/answers   each contestant's private answers (own + judge only)
//   sessions/<CODE>/answered  public "has answered" flags (no choices)
//   sessions/<CODE>/scores    scores (written by the judge only)
// =====================================================================

// ---------- App state ----------
let me = null;                 // signed-in Firebase user (anonymous)
let role = null;               // 'judge' | 'contestant' | 'audience'
let code = null;               // session code
let S = emptyData();           // live copy of database data
let pending = null;            // contestant's selected (not yet submitted) option
let pendingFor = null;         // question index the selection belongs to
let closing = false;           // judge: currently closing a question
let expiredFor = null;         // question index we already re-rendered after time ran out
let timeOffset = 0;            // server time minus local time
let listeners = [];            // active database listeners
let tickTimer = null;
let bank = null;               // question bank (loaded for the judge only)

const SAVE_KEY = "cs-quiz-session";
const app = document.getElementById("app");
const ref = (path) => db.ref("sessions/" + code + (path ? "/" + path : ""));
const now = () => Date.now() + timeOffset;

function emptyData() {
  return { meta: null, state: null, players: {}, answered: {}, scores: {}, myAnswers: {} };
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.hidden = true), 4500);
}
function count(obj) {
  return obj ? Object.values(obj).filter(Boolean).length : 0;
}
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Start up ----------
let booted = false;
db.ref(".info/serverTimeOffset").on("value", (s) => (timeOffset = s.val() || 0));
auth.onAuthStateChanged((user) => {
  if (!user) {
    auth.signInAnonymously().catch((e) => toast("Sign-in failed: " + e.message));
    return;
  }
  me = user;
  if (booted) return;
  booted = true;
  resume();
});

async function resume() {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
  if (!saved) return showHome();
  try {
    await enterSession(saved.role, saved.code, saved.name);
  } catch (e) {
    localStorage.removeItem(SAVE_KEY);
    showHome();
  }
}

// ---------- Home and setup screens ----------
function setHeader(title, right) {
  document.getElementById("hdr-title").textContent = title;
  document.getElementById("hdr-right").innerHTML = right || "";
}

function showHome() {
  role = null;
  detach();
  setHeader("CS Quiz", "");
  app.innerHTML = `
    <div class="grid-3">
      <section class="card">
        <h2>Contestant</h2>
        <p class="muted">Join a quiz and answer the questions.</p>
        <label for="c-name">Your name</label>
        <input type="text" id="c-name" maxlength="24" autocomplete="off">
        <label for="c-code">Session code</label>
        <input type="text" id="c-code" maxlength="6" autocomplete="off">
        <div class="actions"><button class="btn" data-action="join">Join quiz</button></div>
      </section>
      <section class="card">
        <h2>Audience</h2>
        <p class="muted">Watch the questions, progress and rankings.</p>
        <label for="a-code">Session code</label>
        <input type="text" id="a-code" maxlength="6" autocomplete="off">
        <div class="actions"><button class="btn" data-action="watch">Watch quiz</button></div>
      </section>
      <section class="card">
        <h2>Judge</h2>
        <p class="muted">Create a session and control the quiz.</p>
        <div class="actions"><button class="btn" data-action="setup">Create new quiz</button></div>
      </section>
    </div>`;
}

// questions.js contains the answers, so only the judge's browser loads it.
function loadBank() {
  if (bank) return Promise.resolve(bank);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "questions.js";
    s.onload = () => resolve((bank = QUESTION_BANK));
    s.onerror = () => reject(new Error("Could not load questions.js"));
    document.head.appendChild(s);
  });
}

async function showSetup() {
  await loadBank();
  const subjects = [...new Set(bank.map((q) => q.subject))];
  setHeader("New quiz", `<button class="btn secondary small" data-action="home">Back</button>`);
  app.innerHTML = `
    <section class="card" style="max-width:640px;margin:0 auto">
      <h2>Quiz settings</h2>
      <label for="s-name">Quiz name</label>
      <input type="text" id="s-name" value="Computer Science Quiz" maxlength="50">
      <label>Subjects</label>
      <div class="checks">
        ${subjects.map((s) => `<label><input type="checkbox" class="subj" value="${esc(s)}" checked> ${esc(s)} (${bank.filter((q) => q.subject === s).length})</label>`).join("")}
      </div>
      <div class="row">
        <div><label for="s-count">Number of questions</label><input type="number" id="s-count" value="20" min="1" max="100"></div>
        <div><label for="s-order">Question order</label>
          <select id="s-order"><option value="random">Randomized</option><option value="original">Original</option></select></div>
        <div><label for="s-timer">Seconds per question</label><input type="number" id="s-timer" value="30" min="5" max="300"></div>
      </div>
      <div class="actions"><button class="btn" data-action="create">Create session</button></div>
    </section>`;
}

// ---------- Judge: create session ----------
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode() {
  let c = "";
  for (let i = 0; i < 5; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return c;
}

async function createSession() {
  const chosen = [...document.querySelectorAll(".subj:checked")].map((c) => c.value);
  let pool = bank.filter((q) => chosen.includes(q.subject));
  if (!pool.length) return toast("Select at least one subject.");
  if (document.getElementById("s-order").value === "random") pool = shuffle(pool);
  const total = Math.max(1, Math.min(parseInt(document.getElementById("s-count").value) || 20, pool.length));
  const timer = Math.max(5, Math.min(parseInt(document.getElementById("s-timer").value) || 30, 300));
  const name = document.getElementById("s-name").value.trim() || "Computer Science Quiz";
  const deck = pool.slice(0, total).map((q) => ({ id: q.id, category: q.subject, q: q.q, options: q.options, correct: q.answer, explanation: q.explanation }));

  // find a code nobody is using
  let newCode = null;
  for (let i = 0; i < 10 && !newCode; i++) {
    const c = randomCode();
    const exists = (await db.ref("sessions/" + c + "/meta").once("value")).exists();
    if (!exists) newCode = c;
  }
  if (!newCode) return toast("Could not create a unique code. Try again.");

  code = newCode;
  await ref("meta").set({ judgeUid: me.uid, name, timer, total, createdAt: firebase.database.ServerValue.TIMESTAMP });
  await ref().update({ state: { status: "lobby", index: -1, total }, deck });
  await enterSession("judge", code);
}

// ---------- Joining ----------
async function enterSession(r, c, name) {
  role = r;
  code = c;
  let myName = name || "";
  const meta = (await ref("meta").once("value")).val();
  if (!meta) throw new Error("Session not found. Check the code.");
  if (role === "judge" && meta.judgeUid !== me.uid) throw new Error("You are not the judge of this session.");
  if (role === "contestant") {
    const mine = (await ref("players/" + me.uid).once("value")).val();
    if (mine) {
      myName = mine.name;
    } else {
      const status = (await ref("state/status").once("value")).val();
      if (status !== "lobby") throw new Error("This quiz has already started.");
      await ref("players/" + me.uid).set({ name: myName, joinedAt: firebase.database.ServerValue.TIMESTAMP });
    }
  }
  localStorage.setItem(SAVE_KEY, JSON.stringify({ role, code, name: myName }));
  attach();
}

async function joinAs(r) {
  const c = document.getElementById(r === "contestant" ? "c-code" : "a-code").value.trim().toUpperCase();
  const name = r === "contestant" ? document.getElementById("c-name").value.trim() : "";
  if (!c) return toast("Enter the session code.");
  if (r === "contestant" && !name) return toast("Enter your name.");
  try {
    await enterSession(r, c, name);
  } catch (e) {
    role = null;
    toast(e.message);
  }
}

// ---------- Live listeners ----------
function listen(path, apply) {
  const r = ref(path);
  const cb = (snap) => { apply(snap.val()); render(); };
  r.on("value", cb, (err) => toast("Database error: " + err.message));
  listeners.push([r, cb]);
}
function attach() {
  detach();
  S = emptyData();
  listen("meta", (v) => (S.meta = v));
  listen("state", (v) => (S.state = v));
  listen("players", (v) => (S.players = v || {}));
  listen("answered", (v) => (S.answered = v || {}));
  listen("scores", (v) => (S.scores = v || {}));
  if (role === "contestant") listen("answers/" + me.uid, (v) => (S.myAnswers = v || {}));
  tickTimer = setInterval(tick, 250);
}
function detach() {
  listeners.forEach(([r, cb]) => r.off("value", cb));
  listeners = [];
  clearInterval(tickTimer);
  pending = null;
  expiredFor = null;
}

// ---------- Timer ----------
function secondsLeft() {
  const st = S.state;
  return st && st.status === "question" ? Math.max(0, Math.ceil((st.endsAt - now()) / 1000)) : null;
}
// A contestant's timer stops at the moment they submit. The value is kept in
// the browser so it also survives a page refresh.
function frozenKey(i) { return "cs-quiz-frozen-" + code + "-" + me.uid + "-" + i; }
function frozenLeft() {
  if (role !== "contestant" || !S.state || S.state.status !== "question") return null;
  if (!S.myAnswers[S.state.index]) return null;
  const v = localStorage.getItem(frozenKey(S.state.index));
  return v === null ? null : parseInt(v);
}
function timerText() {
  const frozen = frozenLeft();
  if (frozen !== null) return frozen + "s";
  const left = secondsLeft();
  if (left !== null) return left + "s";
  return S.state && S.state.status === "review" ? "Closed" : "–";
}
function tick() {
  document.querySelectorAll(".timer").forEach((el) => (el.textContent = timerText()));
  const st = S.state;
  if (!st || st.status !== "question" || secondsLeft() > 0) return;
  if (expiredFor !== st.index) { expiredFor = st.index; render(); }   // lock the answer buttons
  if (role === "judge") closeQuestion();                              // the judge's browser closes the question
}

// ---------- Judge actions ----------
async function openQuestion(i) {
  const d = (await ref("deck/" + i).once("value")).val();
  await ref("state").set({
    status: "question", index: i, total: S.meta.total,
    endsAt: now() + S.meta.timer * 1000,
    question: { q: d.q, options: d.options, category: d.category }
  });
}

async function closeQuestion() {
  const st = S.state;
  if (closing || !st || st.status !== "question") return;
  closing = true;
  try {
    const idx = st.index;
    const [deckSnap, ansSnap] = await Promise.all([ref("deck").once("value"), ref("answers").once("value")]);
    const deck = deckSnap.val(), answers = ansSnap.val() || {};
    const updates = {};
    Object.keys(S.players).forEach((uid) => {
      let score = 0;
      for (let i = 0; i <= idx; i++) {
        const a = answers[uid] && answers[uid][i];
        if (a && a.choice === deck[i].correct) score++;
      }
      updates["scores/" + uid] = score;
    });
    updates["state/status"] = "review";
    updates["state/reveal"] = { correct: deck[idx].correct, explanation: deck[idx].explanation };
    await ref().update(updates);
  } catch (e) {
    toast("Could not close the question: " + e.message);
  }
  closing = false;
}

async function startQuiz() {
  if (!Object.keys(S.players).length) return toast("Wait for at least one contestant to join.");
  await openQuestion(0);
}
async function nextQuestion() {
  const i = S.state.index;
  if (i + 1 >= S.state.total) await ref("state/status").set("finished");
  else await openQuestion(i + 1);
}
async function endQuiz() {
  if (!confirm("End the quiz now and show final results?")) return;
  if (S.state.status === "question") await closeQuestion();
  await ref("state/status").set("finished");
}

// ---------- Contestant action ----------
async function submitAnswer() {
  const st = S.state, i = st.index;
  if (pending === null || pendingFor !== i || S.myAnswers[i]) return;
  const updates = {};
  updates["answers/" + me.uid + "/" + i] = { choice: pending };
  updates["answered/" + me.uid + "/" + i] = true;
  localStorage.setItem(frozenKey(i), secondsLeft());   // stop this contestant's timer
  try {
    await ref().update(updates);
  } catch (e) {
    localStorage.removeItem(frozenKey(i));
    toast("Answer not accepted. The time may have run out.");
  }
}

// ---------- Rendering ----------
function render() {
  if (!role || !S.meta || !S.state) return;
  if (pendingFor !== S.state.index) pending = null;
  const roleLabel = { judge: "Judge", contestant: "Contestant", audience: "Audience" }[role];
  const who = role === "contestant" && S.players[me.uid] ? " · " + esc(S.players[me.uid].name) : "";
  setHeader(S.meta.name,
    `<span>${roleLabel}${who}</span><span>Session <span class="code">${esc(code)}</span></span>` +
    `<button class="btn secondary small" data-action="leave">Leave</button>`);
  app.innerHTML = role === "judge" ? judgeView() : role === "contestant" ? contestantView() : audienceView();
}

function letterOf(i) { return "ABCD"[i]; }

// Options list. mode: 'interactive' (contestant can click) or 'static'.
function optionsHtml(q, mode, chosen, reveal) {
  return `<div class="options">` + q.options.map((text, i) => {
    let cls = "option", tag = "";
    if (chosen === i) { cls += " selected"; tag = "Your answer"; }
    if (reveal) {
      cls = "option";
      if (i === reveal.correct) { cls += " correct"; tag = chosen === i ? "Your answer · correct" : "Correct"; }
      else if (chosen === i) { cls += " wrong"; tag = "Your answer"; }
    }
    const inner = `<span class="letter">${letterOf(i)}</span><span>${esc(text)}</span>` + (tag ? `<span class="tag">${tag}</span>` : "");
    return mode === "interactive"
      ? `<button class="${cls}" data-choice="${i}">${inner}</button>`
      : `<div class="${cls}">${inner}</div>`;
  }).join("") + `</div>`;
}

// The question card shared by all roles.
function questionCard(opts) {
  const st = S.state;
  if (st.status === "lobby") {
    return `<section class="card center"><h2>Waiting for the judge to start</h2>
      <p class="muted">${Object.keys(S.players).length} contestant(s) joined.</p>${opts.extra || ""}</section>`;
  }
  const q = st.question, reveal = st.status === "review" ? st.reveal : null;
  const timerHtml = opts.showTimer ? `<span class="timer">${timerText()}</span>` : "";
  return `<section class="card">
    <div class="card-head"><div><h3>Question ${st.index + 1} of ${st.total}</h3><span class="muted">${esc(q.category)}</span></div>${timerHtml}</div>
    <div class="question">${esc(q.q)}</div>
    ${optionsHtml(q, opts.mode || "static", opts.chosen, reveal)}
    ${reveal ? `<div class="note"><b>Explanation:</b> ${esc(reveal.explanation)}</div>` : ""}
    ${opts.extra || ""}
  </section>`;
}

function ranked() {
  return Object.keys(S.players).map((uid) => ({
    uid, name: S.players[uid].name, joinedAt: S.players[uid].joinedAt || 0,
    score: S.scores[uid] || 0, answered: count(S.answered[uid])
  })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function playersCard() {
  const st = S.state, i = st.index, total = st.total;
  const list = ranked().sort((a, b) => a.joinedAt - b.joinedAt);
  const rows = list.map((p) => {
    let status = "";
    if (st.status === "question") status = S.answered[p.uid] && S.answered[p.uid][i] ? "Answered" : "Waiting";
    return `<tr class="${p.uid === (me && me.uid) ? "me" : ""}"><td>${esc(p.name)}</td><td>${status}</td><td class="num">${p.answered}/${total}</td></tr>`;
  }).join("");
  return `<section class="card"><h2>Contestants (${list.length})</h2>
    ${list.length ? `<table><tr><th>Name</th><th>Now</th><th class="num">Answered</th></tr>${rows}</table>` : `<p class="muted">No one has joined yet.</p>`}
  </section>`;
}

function leaderboardCard(title) {
  let rank = 0, prev = null;
  const rows = ranked().map((p, i) => {
    if (p.score !== prev) { rank = i + 1; prev = p.score; }
    const cls = (p.uid === (me && me.uid) ? "me " : "") + (rank === 1 && p.score > 0 ? "first" : "");
    return `<tr class="${cls}"><td>${rank}</td><td>${esc(p.name)}</td><td class="num">${p.score}</td></tr>`;
  }).join("");
  return `<section class="card"><h2>${title}</h2>
    ${rows ? `<table><tr><th>#</th><th>Name</th><th class="num">Score</th></tr>${rows}</table>` : `<p class="muted">No contestants yet.</p>`}
  </section>`;
}

function finalView() {
  return `<div class="stack">${leaderboardCard("Final leaderboard")}</div>`;
}

function judgeView() {
  const st = S.state, i = st.index;
  if (st.status === "finished") {
    return finalView() + `<div class="actions"><button class="btn" data-action="home">Start a new quiz</button></div>`;
  }
  let controls = "";
  if (st.status === "lobby") {
    controls = `<p>Share the code <span class="code">${esc(code)}</span> with contestants and the audience. Quiz: ${S.meta.total} questions, ${S.meta.timer}s each.</p>
      <div class="actions"><button class="btn" data-action="start">Start quiz</button></div>`;
  } else if (st.status === "question") {
    const answered = Object.keys(S.players).filter((u) => S.answered[u] && S.answered[u][i]).length;
    controls = `<p>${answered} of ${Object.keys(S.players).length} contestants have answered. The question closes automatically when the timer ends.</p>
      <div class="actions"><button class="btn secondary" data-action="end">End quiz</button></div>`;
  } else {
    const last = i + 1 >= st.total;
    controls = `<div class="actions"><button class="btn" data-action="next">${last ? "Show final results" : "Next question"}</button>
      <button class="btn secondary" data-action="end">End quiz</button></div>`;
  }
  return `<div class="grid">
    <div class="stack">${questionCard({ showTimer: true, extra: controls })}${leaderboardCard("Leaderboard")}</div>
    <div>${playersCard()}</div>
  </div>`;
}

function contestantView() {
  const st = S.state, i = st.index;
  if (!S.players[me.uid]) return `<section class="card center"><p class="muted">Loading…</p></section>`;
  if (st.status === "finished") return finalView();
  const mine = S.myAnswers[i];
  const timeUp = st.status === "question" && now() >= st.endsAt;
  const done = st.status === "lobby" ? 0 : i + (st.status === "review" ? 1 : 0);
  const strip = `<div class="strip">
    <div><span>Time</span><b class="timer">${timerText()}</b></div>
    <div><span>Score</span><b>${S.scores[me.uid] || 0}</b></div>
    <div><span>Progress</span><b>${done}/${st.total}</b></div></div>`;

  let extra = "", mode = "static";
  if (st.status === "question") {
    if (mine) extra = `<div class="note">Answer submitted and locked. Waiting for the question to close.</div>`;
    else if (timeUp) extra = `<div class="note">Time is up. Waiting for the results.</div>`;
    else {
      mode = "interactive";
      extra = `<div class="actions"><button class="btn" data-action="submit" ${pending === null ? "disabled" : ""}>Submit answer</button></div>`;
    }
  } else if (st.status === "review") {
    const result = !mine ? "Not answered" : mine.choice === st.reveal.correct ? "Correct" : "Incorrect";
    extra = `<div class="note"><b>${result}</b></div>`;
  }
  const chosen = mine ? mine.choice : pending;
  return `<div class="stack">${strip}${questionCard({ showTimer: false, mode, chosen, extra })}${leaderboardCard("Leaderboard")}</div>`;
}

function audienceView() {
  const st = S.state;
  if (st.status === "finished") return finalView();
  const answered = st.status === "question" ? Object.keys(S.players).filter((u) => S.answered[u] && S.answered[u][st.index]).length : null;
  const extra = answered !== null ? `<p class="muted" style="margin-top:1rem">${answered} of ${Object.keys(S.players).length} contestants have answered.</p>` : "";
  return `<div class="stack">${questionCard({ showTimer: true, extra })}
    <div class="grid" style="grid-template-columns:1fr 1fr">${playersCard()}${leaderboardCard("Leaderboard")}</div></div>`;
}

// ---------- Button clicks ----------
const actions = {
  home: async () => { localStorage.removeItem(SAVE_KEY); showHome(); },
  setup: showSetup,
  create: createSession,
  join: () => joinAs("contestant"),
  watch: () => joinAs("audience"),
  start: startQuiz,
  next: nextQuestion,
  end: endQuiz,
  submit: submitAnswer,
  leave: async () => { localStorage.removeItem(SAVE_KEY); showHome(); }
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action], [data-choice]");
  if (!el) return;
  if (el.dataset.choice !== undefined) {
    if (S.state && S.state.status === "question") {
      pending = parseInt(el.dataset.choice);
      pendingFor = S.state.index;
      render();
    }
    return;
  }
  const fn = actions[el.dataset.action];
  if (fn) fn().catch((err) => toast(err.message));
});