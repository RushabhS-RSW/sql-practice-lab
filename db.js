// Connection layer for MySQL and PostgreSQL.
// Every query is run inside a transaction that is ROLLED BACK (unless commit=true),
// so practice queries (UPDATE / DELETE / INSERT) never permanently change the data.

const mysql = require('mysql2/promise');
const { Pool, types } = require('pg');
const config = require('./config');
const { TABLES, SCHEMA, DATA } = require('./seed');

// Return DATE / TIMESTAMP as plain strings in Postgres (like MySQL dateStrings).
types.setTypeParser(1082, (v) => v); // date
types.setTypeParser(1114, (v) => v); // timestamp
types.setTypeParser(1184, (v) => v); // timestamptz

const TIMEOUT_MS = 5000;
let mysqlPool, pgPool;

function splitStatements(sql) {
  return sql.split(';').map((s) => s.trim()).filter(Boolean);
}

/* ------------------------------- setup ------------------------------- */

async function setupMySQL() {
  const root = await mysql.createConnection({ ...config.mysql, multipleStatements: true });
  await root.query(`CREATE DATABASE IF NOT EXISTS \`${config.dbName}\``);
  await root.end();
  mysqlPool = mysql.createPool({
    ...config.mysql,
    database: config.dbName,
    multipleStatements: true,
    dateStrings: true,
    connectionLimit: 5,
  });
}

async function setupPostgres() {
  const admin = new Pool({ ...config.postgres, database: 'postgres', max: 1 });
  const { rows } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.dbName]);
  if (!rows.length) await admin.query(`CREATE DATABASE ${config.dbName}`);
  await admin.end();
  pgPool = new Pool({ ...config.postgres, database: config.dbName, max: 5 });
}

async function tablesExist(engine) {
  const sql =
    engine === 'mysql'
      ? `SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'orders'`
      : `SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders'`;
  const r = await raw(engine, sql);
  return Number(r.rows[0][0]) > 0;
}

/** Drop and recreate all tables with the original sample data. */
async function resetDatabase(engine) {
  const drop = [...TABLES].reverse().map((t) => `DROP TABLE IF EXISTS ${t} CASCADE`);
  // Also drop views / extra tables the learner may have created.
  if (engine === 'mysql') {
    const conn = await mysqlPool.getConnection();
    try {
      const [extra] = await conn.query(
        `SELECT table_name AS t, table_type AS k FROM information_schema.tables WHERE table_schema = DATABASE()`
      );
      await conn.query('SET FOREIGN_KEY_CHECKS = 0');
      for (const { t, k } of extra) await conn.query(`DROP ${k === 'VIEW' ? 'VIEW' : 'TABLE'} IF EXISTS \`${t}\``);
      for (const s of [...drop, ...splitStatements(SCHEMA), ...splitStatements(DATA)]) await conn.query(s);
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    } finally {
      conn.release();
    }
  } else {
    const client = await pgPool.connect();
    try {
      await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
      await client.query(SCHEMA);
      await client.query(DATA);
    } finally {
      client.release();
    }
  }
}

async function init() {
  const status = { mysql: null, postgres: null };
  for (const [engine, fn] of [['mysql', setupMySQL], ['postgres', setupPostgres]]) {
    try {
      await fn();
      if (!(await tablesExist(engine))) await resetDatabase(engine);
      status[engine] = 'connected';
    } catch (e) {
      status[engine] = 'error: ' + e.message;
      if (engine === 'mysql') mysqlPool = null;
      else pgPool = null;
    }
  }
  return status;
}

/* ------------------------------ querying ----------------------------- */

// Normalise a driver result into { columns, rows (arrays), affected, command }.
function fromMySQL(rows, fields) {
  // Multi-statement → arrays of results; take the last statement that returned rows.
  if (Array.isArray(fields) && fields.length && Array.isArray(fields[0])) {
    for (let i = rows.length - 1; i >= 0; i--) if (Array.isArray(fields[i])) return fromMySQL(rows[i], fields[i]);
    return fromMySQL(rows[rows.length - 1], undefined);
  }
  if (Array.isArray(fields) && Array.isArray(rows)) {
    return { columns: fields.map((f) => f.name), rows };
  }
  const last = Array.isArray(rows) ? rows[rows.length - 1] : rows;
  return { columns: [], rows: [], affected: last?.affectedRows ?? 0, command: 'OK' };
}

function fromPG(res) {
  if (Array.isArray(res)) {
    for (let i = res.length - 1; i >= 0; i--) if (res[i].fields?.length) return fromPG(res[i]);
    return fromPG(res[res.length - 1]);
  }
  if (res.fields?.length) return { columns: res.fields.map((f) => f.name), rows: res.rows };
  return { columns: [], rows: [], affected: res.rowCount ?? 0, command: res.command };
}

function pool(engine) {
  const p = engine === 'mysql' ? mysqlPool : pgPool;
  if (!p) throw new Error(`${engine === 'mysql' ? 'MySQL' : 'PostgreSQL'} is not connected`);
  return p;
}

/**
 * Run `sql` (optionally followed by `checkSql`) in one transaction.
 * Returns the result of checkSql if given, otherwise of sql.
 */
async function run(engine, sql, { checkSql = null, commit = false } = {}) {
  const started = Date.now();
  if (engine === 'mysql') {
    const conn = await pool('mysql').getConnection();
    try {
      await conn.query(`SET SESSION max_execution_time = ${TIMEOUT_MS}`);
      await conn.beginTransaction();
      const [r, f] = await conn.query({ sql, rowsAsArray: true });
      let out = fromMySQL(r, f);
      if (checkSql) {
        const [cr, cf] = await conn.query({ sql: checkSql, rowsAsArray: true });
        out = { ...fromMySQL(cr, cf), affected: out.affected };
      }
      commit ? await conn.commit() : await conn.rollback();
      return { ...out, ms: Date.now() - started };
    } catch (e) {
      await conn.rollback().catch(() => {});
      throw e;
    } finally {
      conn.release();
    }
  } else {
    const client = await pool('postgres').connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL statement_timeout = ${TIMEOUT_MS}`);
      let out = fromPG(await client.query({ text: sql, rowMode: 'array' }));
      if (checkSql) {
        out = { ...fromPG(await client.query({ text: checkSql, rowMode: 'array' })), affected: out.affected };
      }
      await client.query(commit ? 'COMMIT' : 'ROLLBACK');
      return { ...out, ms: Date.now() - started };
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  }
}

// Read-only helper without transaction wrapping.
async function raw(engine, sql) {
  if (engine === 'mysql') {
    const [r, f] = await pool('mysql').query({ sql, rowsAsArray: true });
    return fromMySQL(r, f);
  }
  return fromPG(await pool('postgres').query({ text: sql, rowMode: 'array' }));
}

async function tableData(engine, table) {
  if (!TABLES.includes(table)) throw new Error('Unknown table');
  return raw(engine, `SELECT * FROM ${table} ORDER BY 1`);
}

async function tableColumns(engine, table) {
  if (!TABLES.includes(table)) throw new Error('Unknown table');
  const schemaCond = engine === 'mysql' ? 'table_schema = DATABASE()' : "table_schema = 'public'";
  return raw(
    engine,
    `SELECT column_name, data_type, is_nullable FROM information_schema.columns
     WHERE ${schemaCond} AND table_name = '${table}' ORDER BY ordinal_position`
  );
}

module.exports = { init, run, raw, resetDatabase, tableData, tableColumns, TABLES };
