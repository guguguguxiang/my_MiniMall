const pool = require('../config/db');

function normalizeImages(images) {
  if (Array.isArray(images)) {
    return images;
  }

  if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  return [];
}

async function getProducts(params) {
  const { page, pageSize, category } = params;
  const offset = (page - 1) * pageSize;

  let countSql = 'SELECT COUNT(*) AS total FROM products';
  let listSql =
    'SELECT id, name, description, price, stock, images, category, created_at, updated_at FROM products';
  const countParams = [];
  const listParams = [];

  if (category) {
    countSql += ' WHERE category = ?';
    listSql += ' WHERE category = ?';
    countParams.push(category);
    listParams.push(category);
  }

  listSql += ' ORDER BY created_at DESC LIMIT ?, ?';
  listParams.push(offset, pageSize);

  const [[{ total }]] = await pool.execute(countSql, countParams);
  const [rows] = await pool.query(listSql, listParams);

  const list = rows.map((item) => ({
    ...item,
    images: normalizeImages(item.images),
  }));

  return {
    list,
    total,
    page,
    pageSize,
  };
}

async function getProductById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, description, price, stock, images, category, created_at, updated_at FROM products WHERE id = ? LIMIT 1',
    [id]
  );

  if (rows.length === 0) {
    return null;
  }

  const product = rows[0];

  return {
    ...product,
    images: normalizeImages(product.images),
  };
}

module.exports = {
  getProducts,
  getProductById,
};
