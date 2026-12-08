const express = require('express');
const path = require('path');
const config = require('./config');
const db = require('./db');
const exercises = require('./exercises');
const interview = require('./interview');

const app = express();
app.use(express.json({ limit: '200kb' }));
app.use(express.static(path.join(__dirname, 'public')));

let status = {};
const ENGINES = ['mysql', 'postgres'];
const engineOf = (v) => (ENGINES.includes(v) ? v : 'mysql');
const solutionFor = (ex, engine) => (typeof ex.solution === 'string' ? ex.solution : ex.solution[engine]);
const findEx = (id) => exercises.find((e) => e.id === id);

/* ---------- answer comparison ---------- */
function norm(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') return v;
  const s = String(v);
  if (/^-?\d+(\.\d+)?$/.test(s.trim())) return Number(s);
  return s;
}
function cellEq(a, b) {
  a = norm(a); b = norm(b);
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 0.01;
  return a === b;
}
const rowKey = (r) => JSON.stringify(r.map((c) => { const n = norm(c); return typeof n === 'number' ? Math.round(n * 100) / 100 : n; }));

function compare(expected, actual, ordered) {
  if (expected.columns.length !== actual.columns.length)
    return { correct: false, reason: `Expected ${expected.columns.length} column(s) but your query returned ${actual.columns.length}.` };
  if (expected.rows.length !== actual.rows.length)
    return { correct: false, reason: `Expected ${expected.rows.length} row(s) but your query returned ${actual.rows.length}.` };
  let e = expected.rows, a = actual.rows;
  if (!ordered) {
    e = [...e].sort((x, y) => rowKey(x).localeCompare(rowKey(y)));
    a = [...a].sort((x, y) => rowKey(x).localeCompare(rowKey(y)));
  }
  for (let i = 0; i < e.length; i++)
    for (let j = 0; j < e[i].length; j++)
      if (!cellEq(e[i][j], a[i][j]))
        return { correct: false, reason: ordered ? `Row ${i + 1} differs (check values and ORDER BY).` : 'Row values differ from the expected output.' };
  const nameWarn = expected.columns.some((c, i) => c.toLowerCase() !== String(actual.columns[i]).toLowerCase());
  return { correct: true, reason: nameWarn ? `Data matches! Tip: expected column names are ${expected.columns.join(', ')}.` : 'Perfect match!' };
}

/* ---------- routes ---------- */
app.get('/api/status', (req, res) => res.json(status));

app.get('/api/exercises', (req, res) =>
  res.json(exercises.map(({ solution, check, ...rest }) => ({ ...rest, isWrite: !!check })))
);

app.get('/api/exercises/:id/expected', async (req, res) => {
  const ex = findEx(req.params.id);
  if (!ex) return res.status(404).json({ error: 'Not found' });
  const engine = engineOf(req.query.engine);
  try {
    res.json(await db.run(engine, solutionFor(ex, engine), { checkSql: ex.check }));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/exercises/:id/solution', (req, res) => {
  const ex = findEx(req.params.id);
  if (!ex) return res.status(404).json({ error: 'Not found' });
  res.json({ solution: solutionFor(ex, engineOf(req.query.engine)), check: ex.check || null });
});

app.post('/api/exercises/:id/submit', async (req, res) => {
  const ex = findEx(req.params.id);
  if (!ex) return res.status(404).json({ error: 'Not found' });
  const engine = engineOf(req.body.engine);
  const sql = String(req.body.sql || '').trim();
  if (!sql) return res.status(400).json({ error: 'Write a query first.' });
  try {
    const expected = await db.run(engine, solutionFor(ex, engine), { checkSql: ex.check });
    const actual = await db.run(engine, sql, { checkSql: ex.check });
    res.json({ actual, expected, verdict: compare(expected, actual, !!ex.ordered) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/run', async (req, res) => {
  const engine = engineOf(req.body.engine);
  const sql = String(req.body.sql || '').trim();
  if (!sql) return res.status(400).json({ error: 'Write a query first.' });
  try {
    res.json(await db.run(engine, sql, { commit: !!req.body.commit }));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/tables', (req, res) => res.json(db.TABLES));

app.get('/api/tables/:name', async (req, res) => {
  const engine = engineOf(req.query.engine);
  try {
    const [data, cols] = await Promise.all([db.tableData(engine, req.params.name), db.tableColumns(engine, req.params.name)]);
    res.json({ ...data, schema: cols.rows });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/reset', async (req, res) => {
  const engine = engineOf(req.body.engine);
  try {
    await db.resetDatabase(engine);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/interview', (req, res) => res.json(interview));

db.init().then((s) => {
  status = s;
  app.listen(config.port, () => {
    console.log(`\n  SQL Practice Lab →  http://localhost:${config.port}`);
    console.log(`  MySQL:      ${s.mysql}`);
    console.log(`  PostgreSQL: ${s.postgres}\n`);
  });
});
