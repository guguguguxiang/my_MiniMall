const pool = require('../config/db');

function createBusinessError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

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

function generateOrderNo() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `${Date.now()}${randomPart}`;
}

async function createOrder(userId, addressId, cartItemIds) {
  const uniqueCartItemIds = [...new Set(cartItemIds)];

  const connection = await pool.getConnection();

  try {
    // 订单事务生命周期：开启事务，确保“写订单/写明细/扣库存/删购物车”要么全成，要么全回滚
    await connection.beginTransaction();

    const [addressRows] = await connection.execute(
      'SELECT id FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
      [addressId, userId]
    );

    if (addressRows.length === 0) {
      throw createBusinessError('收货地址不存在', 400);
    }

    const placeholders = uniqueCartItemIds.map(() => '?').join(', ');
    const [cartRows] = await connection.execute(
      `SELECT ci.id AS cart_item_id, ci.product_id, ci.quantity, p.price, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ? AND ci.id IN (${placeholders})
       FOR UPDATE`,
      [userId, ...uniqueCartItemIds]
    );

    if (cartRows.length !== uniqueCartItemIds.length) {
      throw createBusinessError('存在无效的购物车项', 400);
    }

    let totalPrice = 0;
    for (const item of cartRows) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw createBusinessError('购物车商品数量非法', 400);
      }

      if (item.stock < item.quantity) {
        throw createBusinessError('库存不足，无法创建订单', 400);
      }

      totalPrice += Number(item.price) * item.quantity;
    }

    const orderNo = generateOrderNo();
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (order_no, user_id, address_id, total_price, status) VALUES (?, ?, ?, ?, ?)',
      [orderNo, userId, addressId, totalPrice.toFixed(2), 'pending']
    );

    const orderId = orderResult.insertId;

    for (const item of cartRows) {
      // 价格快照：把下单瞬间的最新单价固化到 order_items.price，避免后续商品改价污染历史订单
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );

      // 并发防超卖：通过 stock >= quantity 的条件更新兜底，防止库存被并发扣成负数
      const [stockResult] = await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.product_id, item.quantity]
      );

      if (stockResult.affectedRows !== 1) {
        throw createBusinessError('库存不足，无法创建订单', 400);
      }
    }

    await connection.execute(
      `DELETE FROM cart_items
       WHERE user_id = ? AND id IN (${placeholders})`,
      [userId, ...uniqueCartItemIds]
    );

    await connection.commit();

    return {
      id: orderId,
      order_no: orderNo,
      user_id: userId,
      address_id: addressId,
      total_price: totalPrice.toFixed(2),
      status: 'pending',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getOrders(userId, status) {
  let orderSql =
    'SELECT id, order_no, user_id, address_id, total_price, status, created_at, updated_at FROM orders WHERE user_id = ?';
  const orderParams = [userId];

  if (status) {
    orderSql += ' AND status = ?';
    orderParams.push(status);
  }

  orderSql += ' ORDER BY created_at DESC';

  const [orderRows] = await pool.execute(orderSql, orderParams);

  if (orderRows.length === 0) {
    return { list: [] };
  }

  const orderIds = orderRows.map((order) => order.id);
  const placeholders = orderIds.map(() => '?').join(', ');

  const [itemRows] = await pool.execute(
    `SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, p.name, p.images
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id IN (${placeholders})
     ORDER BY oi.id ASC`,
    orderIds
  );

  const itemMap = new Map();
  for (const item of itemRows) {
    if (!itemMap.has(item.order_id)) {
      itemMap.set(item.order_id, []);
    }

    itemMap.get(item.order_id).push({
      id: item.id,
      order_id: item.order_id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
      name: item.name,
      images: normalizeImages(item.images),
    });
  }

  const list = orderRows.map((order) => ({
    ...order,
    items: itemMap.get(order.id) || [],
  }));

  return { list };
}

async function getOrderDetail(userId, orderId) {
  const [orderRows] = await pool.execute(
    `SELECT o.id, o.order_no, o.user_id, o.address_id, o.total_price, o.status, o.created_at, o.updated_at,
            a.name AS receiver_name, a.phone AS receiver_phone, a.province, a.city, a.district, a.detail
     FROM orders o
     JOIN addresses a ON a.id = o.address_id
     WHERE o.id = ? AND o.user_id = ?
     LIMIT 1`,
    [orderId, userId]
  );

  if (orderRows.length === 0) {
    throw createBusinessError('订单不存在', 404);
  }

  const order = orderRows[0];

  const [itemRows] = await pool.execute(
    `SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, p.name, p.images
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?
     ORDER BY oi.id ASC`,
    [orderId]
  );

  return {
    ...order,
    address: {
      id: order.address_id,
      name: order.receiver_name,
      phone: order.receiver_phone,
      province: order.province,
      city: order.city,
      district: order.district,
      detail: order.detail,
    },
    items: itemRows.map((item) => ({
      id: item.id,
      order_id: item.order_id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
      name: item.name,
      images: normalizeImages(item.images),
    })),
  };
}

async function cancelOrder(userId, orderId) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [orderRows] = await connection.execute(
      'SELECT id, status FROM orders WHERE id = ? AND user_id = ? LIMIT 1 FOR UPDATE',
      [orderId, userId]
    );

    if (orderRows.length === 0) {
      throw createBusinessError('订单不存在', 404);
    }

    const order = orderRows[0];
    if (order.status !== 'pending') {
      throw createBusinessError('仅待支付订单可取消', 400);
    }

    const [itemRows] = await connection.execute(
      'SELECT product_id, quantity FROM order_items WHERE order_id = ? FOR UPDATE',
      [orderId]
    );

    await connection.execute('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?', [
      'cancelled',
      orderId,
      userId,
    ]);

    for (const item of itemRows) {
      await connection.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [
        item.quantity,
        item.product_id,
      ]);
    }

    await connection.commit();

    return {
      id: orderId,
      status: 'cancelled',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderDetail,
  cancelOrder,
};
