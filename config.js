// Database connection settings. Change these if your setup differs.
module.exports = {
  port: process.env.PORT || 3000,
  dbName: 'sql_practice',
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'password',
  },
  postgres: {
    host: process.env.PG_HOST || '127.0.0.1',
    port: Number(process.env.PG_PORT || 5432),
    user: process.env.PG_USER || 'root',
    password: process.env.PG_PASSWORD || 'password',
  },
};
