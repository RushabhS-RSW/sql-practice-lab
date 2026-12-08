/* SQL Practice Lab – frontend */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

const state = {
  engine: store.get('engine', 'mysql'),
  exercises: [],
  level: 'all',
  current: null,
  interview: [],
  ivLevel: 'all',
};
const ENGINE_LABEL = { mysql: 'MySQL', postgres: 'PostgreSQL' };

async function api(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { 'Content-Type': 'application/json' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

function gridHTML(result, { max = 500 } = {}) {
  if (!result.columns || !result.columns.length) {
    return `<div class="meta">✔ Statement executed${result.affected !== undefined ? ` — ${result.affected} row(s) affected` : ''}${result.ms !== undefined ? ` · ${result.ms} ms` : ''}</div>`;
  }
  const rows = result.rows.slice(0, max);
  return `<div class="grid-wrap"><table class="grid"><thead><tr>${result.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((v) => (v === null ? '<td class="null">NULL</td>' : `<td>${esc(v)}</td>`)).join('')}</tr>`).join('')}
    ${rows.length ? '' : `<tr><td class="null" colspan="${result.columns.length}">(no rows)</td></tr>`}</tbody></table></div>
    <div class="meta">${result.rows.length} row(s)${result.ms !== undefined ? ` · ${result.ms} ms` : ''}${result.affected ? ` · ${result.affected} row(s) affected by your statement` : ''}</div>`;
}

function editorKeys(textarea, onRun) {
  textarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en, value } = textarea;
      textarea.value = value.slice(0, s) + '  ' + value.slice(en);
      textarea.selectionStart = textarea.selectionEnd = s + 2;
    }
  });
}

/* ------------------------------ engine / tabs ------------------------------ */
function setEngine(engine) {
  state.engine = engine;
  store.set('engine', engine);
  $$('#engineSwitch button').forEach((b) => b.classList.toggle('active', b.dataset.engine === engine));
  renderExList();
  if (state.current) openExercise(state.current);
  renderSchema();
  if ($('#view-tables').classList.contains('active')) renderTables();
}

$$('#engineSwitch button').forEach((b) => b.addEventListener('click', () => setEngine(b.dataset.engine)));
$$('#tabs button').forEach((b) =>
  b.addEventListener('click', () => {
    $$('#tabs button').forEach((x) => x.classList.toggle('active', x === b));
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + b.dataset.tab));
    if (b.dataset.tab === 'tables') renderTables();
    if (b.dataset.tab === 'practice' && state.current) history.replaceState(null, '', '#practice/' + state.current);
    else history.replaceState(null, '', '#' + b.dataset.tab);
  })
);

$('#resetBtn').addEventListener('click', async () => {
  if (!confirm(`Reset all tables in ${ENGINE_LABEL[state.engine]} to the original sample data?`)) return;
  try {
    await api('/api/reset', { method: 'POST', body: { engine: state.engine } });
    toast(`${ENGINE_LABEL[state.engine]} database reset ✓`);
    if (state.current) openExercise(state.current, true);
    renderSchema();
    if ($('#view-tables').classList.contains('active')) renderTables();
  } catch (e) { toast(e.message); }
});

async function loadStatus() {
  const s = await api('/api/status');
  for (const k of ['mysql', 'postgres']) {
    const dot = $('#dot-' + k);
    dot.className = 'dot ' + (s[k] === 'connected' ? 'ok' : 'err');
    dot.parentElement.title = `${ENGINE_LABEL[k]}: ${s[k]}`;
  }
}

/* -------------------------------- practice -------------------------------- */
const solvedKey = () => 'solved_' + state.engine;
const isSolved = (id) => store.get(solvedKey(), []).includes(id);
function markSolved(id) {
  const s = new Set(store.get(solvedKey(), []));
  s.add(id);
  store.set(solvedKey(), [...s]);
}

$$('#levelChips button').forEach((b) =>
  b.addEventListener('click', () => {
    state.level = b.dataset.level;
    $$('#levelChips button').forEach((x) => x.classList.toggle('active', x === b));
    renderExList();
  })
);

function renderExList() {
  const list = state.exercises.filter((e) => state.level === 'all' || e.level === state.level);
  const solved = list.filter((e) => isSolved(e.id)).length;
  $('#progress').innerHTML = `${solved} / ${list.length} solved on ${ENGINE_LABEL[state.engine]}<div class="bar"><div style="width:${list.length ? (solved / list.length) * 100 : 0}%"></div></div>`;
  let html = '', lastLevel = '';
  list.forEach((e) => {
    if (e.level !== lastLevel) { html += `<div class="group-h">${e.level}</div>`; lastLevel = e.level; }
    html += `<li data-id="${e.id}" class="${state.current === e.id ? 'active' : ''}">
      <span class="num">${e.id.toUpperCase()}</span>
      <span class="t">${esc(e.title)}<span class="c">${esc(e.concept)}${e.isWrite ? ' · modifies data' : ''}</span></span>
      ${isSolved(e.id) ? '<span class="done">✓</span>' : ''}</li>`;
  });
  $('#exList').innerHTML = html;
  $$('#exList li').forEach((li) => li.addEventListener('click', () => openExercise(li.dataset.id)));
}

async function tablePreview(name) {
  const t = await api(`/api/tables/${name}?engine=${state.engine}`);
  const schema = t.schema.map(([c, type, nul]) => `<span><b>${esc(c)}</b> ${esc(type)}${nul === 'NO' ? ' not null' : ''}</span>`).join('');
  return `<details class="tbl" open><summary>${name} <span class="muted small">(${t.rows.length} rows — current data)</span></summary>
    <div class="inner"><div class="schema">${schema}</div>${gridHTML(t)}</div></details>`;
}

async function openExercise(id, keepEditor = false) {
  const ex = state.exercises.find((e) => e.id === id);
  if (!ex) return;
  const sql = $('#sql');
  const prevSql = keepEditor ? sql.value : null;
  state.current = id;
  state.ex = ex;
  state.cache = {};
  history.replaceState(null, '', '#practice/' + id);
  renderExList();
  $(`#exList li[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest' });

  $('#exHead').innerHTML = `
    <div><span class="badge ${ex.level}">${ex.level}</span><span class="badge tag">${esc(ex.concept)}</span>${ex.isWrite ? '<span class="badge write">modifies data</span>' : ''}${isSolved(id) ? '<span class="badge beginner">✓ solved</span>' : ''}</div>
    <h1>${ex.id.toUpperCase()}. ${esc(ex.title)}</h1>
    <div class="task">${esc(ex.task)}</div>
    ${ex.ordered ? '<div class="note">⚠ Row order matters.</div>' : '<div class="muted small">Row order does not matter.</div>'}
    ${ex.isWrite ? '<div class="note">Runs in a transaction that is rolled back. The checker compares the table <i>after</i> your statement.</div>' : ''}`;

  $('#editorTitle').innerHTML = `Your query <span class="muted small">— ${ENGINE_LABEL[state.engine]}</span>`;
  sql.placeholder = `Write your ${ENGINE_LABEL[state.engine]} query here…`;
  sql.value = prevSql ?? store.get(draftKey(), '');
  if (!keepEditor) resetResults();
  showProbTab(state.probTab || 'tables');
}

const draftKey = () => `draft_${state.engine}_${state.current}`;
function resetResults() {
  state.last = null;
  $('#verdictPill').className = 'verdict-pill';
  $('#verdictPill').textContent = '';
  $('#resBody').innerHTML = '<div class="empty">Write a query and press <b>Run &amp; Check</b> (⌘/Ctrl + Enter).</div>';
}

async function showProbTab(tab) {
  state.probTab = tab;
  $$('#probTabs button').forEach((b) => b.classList.toggle('active', b.dataset.pt === tab));
  const body = $('#probBody');
  const ex = state.ex;
  const id = ex.id;
  const stale = () => state.current !== id || state.probTab !== tab;
  try {
    if (tab === 'tables') {
      const cur = ex.tables.includes(state.tbl) ? state.tbl : ex.tables[0];
      state.tbl = cur;
      const pills = ex.tables.map((t) => `<button data-t="${t}" class="${t === cur ? 'active' : ''}">${t}</button>`).join('');
      body.innerHTML = `<div class="tbl-pills">${pills}</div><div id="tblView" class="muted">Loading…</div>`;
      $$('.tbl-pills button', body).forEach((b) => b.addEventListener('click', () => { state.tbl = b.dataset.t; showProbTab('tables'); }));
      const t = await api(`/api/tables/${cur}?engine=${state.engine}`);
      if (stale()) return;
      const schema = t.schema.map(([c, type, nul]) => `<span><b>${esc(c)}</b> ${esc(type)}${nul === 'NO' ? ' not null' : ''}</span>`).join('');
      $('#tblView').outerHTML = `<div class="schema">${schema}</div>${gridHTML(t)}`;
    } else if (tab === 'expected') {
      body.innerHTML = '<div class="muted">Loading…</div>';
      const r = state.cache.expected || (state.cache.expected = await api(`/api/exercises/${id}/expected?engine=${state.engine}`));
      if (stale()) return;
      body.innerHTML = `${ex.isWrite ? '<div class="muted small" style="margin-bottom:8px">Table contents after a correct statement:</div>' : ''}${gridHTML(r)}`;
    } else if (tab === 'hint') {
      body.innerHTML = `<div class="hintbox">💡 ${esc(ex.hint)}</div>`;
    } else {
      body.innerHTML = '<div class="muted">Loading…</div>';
      const s = await api(`/api/exercises/${id}/solution?engine=${state.engine}`);
      if (stale()) return;
      body.innerHTML = `<div class="muted small">Solution for ${ENGINE_LABEL[state.engine]} — try it yourself first!</div>
        <pre class="code">${esc(s.solution)}</pre>
        ${s.check ? `<div class="muted small">Checked with: <code>${esc(s.check)}</code></div>` : ''}
        <div class="row"><button id="useSol">Copy into editor</button></div>`;
      $('#useSol').addEventListener('click', () => { $('#sql').value = s.solution; store.set(draftKey(), s.solution); $('#sql').focus(); });
    }
  } catch (e) {
    if (!stale()) body.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}
$$('#probTabs button').forEach((b) => b.addEventListener('click', () => showProbTab(b.dataset.pt)));

function showResTab(tab) {
  state.resTab = tab;
  $$('#resTabs button').forEach((b) => b.classList.toggle('active', b.dataset.rt === tab));
  const r = state.last;
  if (!r) return;
  const out = $('#resBody');
  if (r.error) { out.innerHTML = `<div class="error">${ENGINE_LABEL[state.engine]} error:\n${esc(r.error)}</div>`; return; }
  const banner = `<div class="verdict ${r.verdict.correct ? 'ok' : 'no'}">${r.verdict.correct ? '✅ Correct!' : '❌ Not quite.'} ${esc(r.verdict.reason)}</div>`;
  out.innerHTML = tab === 'mine'
    ? banner + gridHTML(r.actual)
    : banner + `<div class="two"><div><h3 class="muted small">YOUR OUTPUT</h3>${gridHTML(r.actual)}</div><div><h3 class="muted small">EXPECTED OUTPUT</h3>${gridHTML(r.expected)}</div></div>`;
}
$$('#resTabs button').forEach((b) => b.addEventListener('click', () => showResTab(b.dataset.rt)));

async function submitExercise() {
  const id = state.current;
  $('#resBody').innerHTML = '<div class="empty">Running…</div>';
  const pill = $('#verdictPill');
  try {
    const r = await api(`/api/exercises/${id}/submit`, { method: 'POST', body: { engine: state.engine, sql: $('#sql').value } });
    state.last = r;
    if (r.verdict.correct) { markSolved(id); renderExList(); }
    pill.className = 'verdict-pill ' + (r.verdict.correct ? 'ok' : 'no');
    pill.textContent = r.verdict.correct ? '✅ Correct' : '❌ Wrong answer';
    showResTab(r.verdict.correct ? 'mine' : 'compare');
  } catch (e) {
    state.last = { error: e.message };
    pill.className = 'verdict-pill no';
    pill.textContent = '⚠ Error';
    showResTab(state.resTab || 'mine');
  }
}

function stepExercise(dir) {
  const list = state.exercises.filter((e) => state.level === 'all' || e.level === state.level);
  const i = list.findIndex((e) => e.id === state.current);
  const next = list[i + dir];
  if (next) openExercise(next.id);
}

$('#sql').addEventListener('input', () => store.set(draftKey(), $('#sql').value));
editorKeys($('#sql'), submitExercise);
$('#runBtn').addEventListener('click', submitExercise);
$('#nextBtn').addEventListener('click', () => stepExercise(1));
$('#prevBtn').addEventListener('click', () => stepExercise(-1));
$('#clearBtn').addEventListener('click', () => { $('#sql').value = ''; store.set(draftKey(), ''); $('#sql').focus(); });
$('#toggleSide').addEventListener('click', () => $('#sidebar').classList.toggle('hidden'));

/* draggable editor/results splitter */
function makeSplitter(split) {
  const handle = $('.splitter', split);
  const key = 'split_' + split.id;
  const saved = store.get(key, null);
  if (saved) split.style.setProperty('--editor-h', saved + '%');
  handle.addEventListener('mousedown', (e) => {
    e.preventDefault();
    handle.classList.add('drag');
    const rect = split.getBoundingClientRect();
    const move = (ev) => {
      const pct = Math.min(80, Math.max(15, ((ev.clientY - rect.top) / rect.height) * 100));
      split.style.setProperty('--editor-h', pct + '%');
      store.set(key, Math.round(pct));
    };
    const up = () => { handle.classList.remove('drag'); removeEventListener('mousemove', move); removeEventListener('mouseup', up); };
    addEventListener('mousemove', move);
    addEventListener('mouseup', up);
  });
}
makeSplitter($('#exSplit'));
makeSplitter($('#pgSplit'));

/* -------------------------------- interview -------------------------------- */
const knownSet = () => new Set(store.get('iv_known', []));
let allOpen = false;

$$('#ivLevelChips button').forEach((b) =>
  b.addEventListener('click', () => {
    state.ivLevel = b.dataset.level;
    $$('#ivLevelChips button').forEach((x) => x.classList.toggle('active', x === b));
    renderInterview();
  })
);
$('#ivTag').addEventListener('change', renderInterview);
$('#ivSearch').addEventListener('input', renderInterview);
$('#ivToggleAll').addEventListener('click', () => {
  allOpen = !allOpen;
  $('#ivToggleAll').textContent = allOpen ? 'Hide all answers' : 'Show all answers';
  $$('.qa').forEach((q) => q.classList.toggle('open', allOpen));
});
$('#ivQuiz').addEventListener('click', () => {
  const cards = $$('.qa');
  if (!cards.length) return;
  const known = knownSet();
  const pool = cards.filter((c) => !known.has(c.dataset.idx));
  const pick = (pool.length ? pool : cards)[Math.floor(Math.random() * (pool.length || cards.length))];
  cards.forEach((c) => { c.classList.remove('focus', 'open'); });
  pick.classList.add('focus');
  pick.scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast('Answer it out loud first, then click the question to reveal');
});

function renderInterview() {
  const tag = $('#ivTag').value;
  const q = $('#ivSearch').value.toLowerCase();
  const known = knownSet();
  const items = state.interview
    .map((it, idx) => ({ ...it, idx: String(idx) }))
    .filter((it) => (state.ivLevel === 'all' || it.level === state.ivLevel) && (tag === 'all' || it.tag === tag) && (!q || (it.q + it.a).toLowerCase().includes(q)));
  const k = items.filter((i) => known.has(i.idx)).length;
  $('#ivProgress').innerHTML = `${items.length} questions · ${k} marked as “I know this”<div class="bar"><div style="width:${items.length ? (k / items.length) * 100 : 0}%"></div></div>`;
  $('#ivList').innerHTML = items
    .map((it, n) => `<div class="qa ${known.has(it.idx) ? 'known' : ''} ${allOpen ? 'open' : ''}" data-idx="${it.idx}">
      <div class="q"><span class="qn">Q${n + 1}</span><span class="qt">${esc(it.q)}</span>
        <span><span class="badge ${it.level}">${it.level}</span><span class="badge tag">${esc(it.tag)}</span></span></div>
      <div class="a">${esc(it.a)}${it.code ? `<pre class="code">${esc(it.code)}</pre>` : ''}
        <div class="actions"><button data-act="known">${known.has(it.idx) ? '↺ Mark as not known' : '✓ I know this'}</button>
        ${it.code ? '<button data-act="try">▶ Try in Playground</button>' : ''}</div></div></div>`)
    .join('');
  $$('.qa').forEach((card) => {
    $('.q', card).addEventListener('click', () => card.classList.toggle('open'));
    $$('.actions button', card).forEach((b) =>
      b.addEventListener('click', () => {
        const it = state.interview[card.dataset.idx];
        if (b.dataset.act === 'known') {
          const s = knownSet();
          s.has(card.dataset.idx) ? s.delete(card.dataset.idx) : s.add(card.dataset.idx);
          store.set('iv_known', [...s]);
          renderInterview();
        } else {
          $('#pgSql').value = it.code;
          $('[data-tab="playground"]').click();
        }
      })
    );
  });
}

/* -------------------------------- playground -------------------------------- */
async function runPlayground() {
  const out = $('#pgResult');
  out.innerHTML = '<div class="empty">Running…</div>';
  const commit = $('#pgCommit').checked;
  try {
    const r = await api('/api/run', { method: 'POST', body: { engine: state.engine, sql: $('#pgSql').value, commit } });
    out.innerHTML = gridHTML(r) + `<div class="meta">${commit ? '💾 Changes committed.' : '↺ Rolled back (nothing saved).'}</div>`;
    if (commit) renderSchema();
  } catch (e) {
    out.innerHTML = `<div class="error">${ENGINE_LABEL[state.engine]} error:\n${esc(e.message)}</div>`;
  }
}
$('#pgRun').addEventListener('click', runPlayground);
$('#pgClear').addEventListener('click', () => { $('#pgSql').value = ''; $('#pgSql').focus(); });
editorKeys($('#pgSql'), runPlayground);

function insertAtCursor(ta, text) {
  const { selectionStart: s, selectionEnd: e, value } = ta;
  ta.value = value.slice(0, s) + text + value.slice(e);
  ta.selectionStart = ta.selectionEnd = s + text.length;
  ta.focus();
}

async function renderSchema() {
  $('#pgEngine').textContent = '— ' + ENGINE_LABEL[state.engine];
  const box = $('#pgSchema');
  try {
    const names = await api('/api/tables');
    const tables = await Promise.all(names.map((n) => api(`/api/tables/${n}?engine=${state.engine}`).then((t) => ({ n, t }))));
    box.innerHTML = tables.map(({ n, t }) => `<div class="sch-t"><button data-t="${n}">▸ ${n} <span class="muted small">(${t.rows.length})</span></button>
      <div class="sch-cols">${t.schema.map(([c, type]) => `<div data-c="${esc(c)}">${esc(c)}<span>${esc(type)}</span></div>`).join('')}</div></div>`).join('');
    $$('.sch-t > button', box).forEach((b) => b.addEventListener('click', async () => {
      const t = await api(`/api/tables/${b.dataset.t}?engine=${state.engine}`);
      $('#pgResult').innerHTML = `<div class="meta" style="margin:0 0 8px">Preview of <b>${b.dataset.t}</b> (read only)</div>${gridHTML(t)}`;
    }));
    $$('.sch-cols div', box).forEach((d) => d.addEventListener('click', () => insertAtCursor($('#pgSql'), d.dataset.c)));
  } catch (e) {
    box.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

/* --------------------------------- tables --------------------------------- */
async function renderTables() {
  $('#tblEngine').textContent = '— ' + ENGINE_LABEL[state.engine];
  try {
    const names = await api('/api/tables');
    $('#tblList').innerHTML = (await Promise.all(names.map(tablePreview))).join('');
  } catch (e) {
    $('#tblList').innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

/* ---------------------------------- boot ---------------------------------- */
(async function boot() {
  await loadStatus().catch(() => {});
  state.exercises = await api('/api/exercises');
  state.interview = await api('/api/interview');
  setEngine(state.engine);
  renderInterview();
  const [tab, ex] = location.hash.slice(1).split('/');
  await openExercise(ex || state.exercises[0].id);
  if (tab && tab !== 'practice') $(`[data-tab="${tab}"]`)?.click();
})();
