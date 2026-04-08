const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function initDb() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || process.env.DB_PASS || '';

  const sqlFilePath = path.resolve(__dirname, '../init_db.sql');
  const sql = fs.readFileSync(sqlFilePath, 'utf8');

  const connection = await mysql.createConnection({
    host,
    user,
    password,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('✅ 数据库初始化完成（init_db.sql 已执行）');
  } finally {
    await connection.end();
  }
}

initDb().catch((error) => {
  console.error('❌ 数据库初始化失败：', error.message);
  process.exit(1);
});
