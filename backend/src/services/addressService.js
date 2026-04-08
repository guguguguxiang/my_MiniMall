const pool = require('../config/db');

async function addAddress(userId, payload) {
  const { name, phone, province, city, district, detail, is_default } = payload;
  const shouldSetDefault = Boolean(is_default);

  if (shouldSetDefault) {
    await pool.execute('UPDATE addresses SET is_default = false WHERE user_id = ?', [userId]);
  }

  const [result] = await pool.execute(
    `INSERT INTO addresses (user_id, name, phone, province, city, district, detail, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, name, phone, province, city, district, detail, shouldSetDefault]
  );

  return {
    id: result.insertId,
    user_id: userId,
    name,
    phone,
    province,
    city,
    district,
    detail,
    is_default: shouldSetDefault,
  };
}

async function getAddresses(userId) {
  const [rows] = await pool.execute(
    `SELECT id, user_id, name, phone, province, city, district, detail, is_default, created_at
     FROM addresses
     WHERE user_id = ?
     ORDER BY is_default DESC, created_at DESC`,
    [userId]
  );

  return rows;
}

module.exports = {
  addAddress,
  getAddresses,
};
