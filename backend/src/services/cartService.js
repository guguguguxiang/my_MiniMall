const pool = require('../config/db');

async function addToCart(userId, productId, quantity) {
  const [productRows] = await pool.execute('SELECT id, stock FROM products WHERE id = ? LIMIT 1', [productId]);
  if (productRows.length === 0) {
    return { error: { statusCode: 404, message: '商品不存在' } };
  }

  const product = productRows[0];
  if (quantity > product.stock) {
    return { error: { statusCode: 400, message: '库存不足' } };
  }

  const [cartRows] = await pool.execute(
    'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? LIMIT 1',
    [userId, productId]
  );

  if (cartRows.length > 0) {
    const cartItem = cartRows[0];
    const nextQuantity = cartItem.quantity + quantity;

    if (nextQuantity > product.stock) {
      return { error: { statusCode: 400, message: '库存不足' } };
    }

    await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [
      nextQuantity,
      cartItem.id,
      userId,
    ]);

    return { id: cartItem.id, product_id: productId, quantity: nextQuantity };
  }

  const [insertResult] = await pool.execute(
    'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
    [userId, productId, quantity]
  );

  return { id: insertResult.insertId, product_id: productId, quantity };
}

async function getCart(userId) {
  const [rows] = await pool.execute(
    `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.images
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?
     ORDER BY ci.created_at DESC`,
    [userId]
  );

  const list = rows.map((item) => {
    let images = [];
    if (Array.isArray(item.images)) {
      images = item.images;
    } else if (typeof item.images === 'string') {
      try {
        const parsed = JSON.parse(item.images);
        images = Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        images = [];
      }
    }

    return {
      id: item.id,
      product_id: item.product_id,
      quantity: item.quantity,
      name: item.name,
      price: item.price,
      image: images[0] || '',
      images,
      subtotal: (Number(item.price) * item.quantity).toFixed(2),
    };
  });

  const totalPrice = list.reduce((sum, item) => sum + Number(item.subtotal), 0).toFixed(2);

  return { list, totalPrice };
}

async function updateCart(userId, cartId, quantity) {
  const [rows] = await pool.execute(
    `SELECT ci.id, p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = ? AND ci.user_id = ?
     LIMIT 1`,
    [cartId, userId]
  );

  if (rows.length === 0) {
    return { error: { statusCode: 404, message: '购物车项不存在' } };
  }

  const item = rows[0];
  if (quantity > item.stock) {
    return { error: { statusCode: 400, message: '库存不足' } };
  }

  await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [
    quantity,
    cartId,
    userId,
  ]);

  return { id: cartId, quantity };
}

async function deleteCart(userId, cartId) {
  const [result] = await pool.execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [
    cartId,
    userId,
  ]);

  if (result.affectedRows === 0) {
    return { error: { statusCode: 404, message: '购物车项不存在' } };
  }

  return { id: cartId };
}

module.exports = {
  addToCart,
  getCart,
  updateCart,
  deleteCart,
};
