// Creates the `sql_practice` database in MySQL and PostgreSQL and (re)loads the 5 tables.
const db = require('./db');

(async () => {
  const status = await db.init();
  for (const engine of ['mysql', 'postgres']) {
    if (status[engine] !== 'connected') {
      console.log(`✗ ${engine}: ${status[engine]}`);
      continue;
    }
    await db.resetDatabase(engine);
    console.log(`✓ ${engine}: database sql_practice ready with tables ${db.TABLES.join(', ')}`);
  }
  process.exit(0);
})();
