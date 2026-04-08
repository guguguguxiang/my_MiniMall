const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BASE_URL = `http://127.0.0.1:${process.env.PORT || 3000}`;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...((options && options.headers) || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (error) {
    data = { raw: text };
  }

  return { status: res.status, data };
}

async function main() {
  const pool = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
  });

  const connection = await pool.getConnection();

  const marker = `order_test_${Date.now()}`;
  const productAName = `${marker}_A`;
  const productBName = `${marker}_B`;
  const productCName = `${marker}_C`;

  try {
    const health = await requestJson(`${BASE_URL}/api/health`, { method: 'GET' });
    assert(health.status === 200, `服务未就绪，/api/health 返回 ${health.status}`);

    await connection.beginTransaction();

    const [userResult] = await connection.execute(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [`${marker}_user`, `${marker}@example.com`, 'test_hash']
    );
    const userId = Number(userResult.insertId);

    const [addressResult] = await connection.execute(
      `INSERT INTO addresses (user_id, name, phone, province, city, district, detail, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, '测试用户', '13800000000', '广东省', '深圳市', '南山区', '科技园 1 号', true]
    );
    const addressId = Number(addressResult.insertId);

    const [productAResult] = await connection.execute(
      'INSERT INTO products (name, description, price, stock, images, category) VALUES (?, ?, ?, ?, ?, ?)',
      [productAName, '测试商品A', 99.5, 20, JSON.stringify(['a.jpg']), 'test']
    );
    const productAId = Number(productAResult.insertId);

    const [productBResult] = await connection.execute(
      'INSERT INTO products (name, description, price, stock, images, category) VALUES (?, ?, ?, ?, ?, ?)',
      [productBName, '测试商品B', 15.2, 10, JSON.stringify(['b.jpg']), 'test']
    );
    const productBId = Number(productBResult.insertId);

    const [productCResult] = await connection.execute(
      'INSERT INTO products (name, description, price, stock, images, category) VALUES (?, ?, ?, ?, ?, ?)',
      [productCName, '测试商品C', 88.0, 6, JSON.stringify(['c.jpg']), 'test']
    );
    const productCId = Number(productCResult.insertId);

    const [cartAResult] = await connection.execute(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productAId, 2]
    );
    const cartAId = Number(cartAResult.insertId);

    const [cartBResult] = await connection.execute(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productBId, 3]
    );
    const cartBId = Number(cartBResult.insertId);

    await connection.commit();

    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1h' });

    // ========== 正常下单测试 ==========
    const createRes = await requestJson(`${BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        address_id: addressId,
        cart_item_ids: [cartAId, cartBId],
      }),
    });

    assert(createRes.status === 200, `正常下单失败: ${JSON.stringify(createRes.data)}`);
    const orderId = createRes.data.data.id;

    const [[orderRow]] = await pool.execute('SELECT id, total_price, status FROM orders WHERE id = ? LIMIT 1', [
      orderId,
    ]);
    const [itemRows] = await pool.execute(
      'SELECT product_id, quantity, price FROM order_items WHERE order_id = ? ORDER BY id ASC',
      [orderId]
    );
    const [[productARow]] = await pool.execute('SELECT stock FROM products WHERE id = ? LIMIT 1', [productAId]);
    const [[productBRow]] = await pool.execute('SELECT stock FROM products WHERE id = ? LIMIT 1', [productBId]);
    const [cartAfterRows] = await pool.execute('SELECT id FROM cart_items WHERE id IN (?, ?)', [cartAId, cartBId]);

    const expectedTotal = (99.5 * 2 + 15.2 * 3).toFixed(2);
    assert(orderRow, 'orders 未生成记录');
    assert(String(orderRow.total_price) === expectedTotal, `orders.total_price 异常: ${orderRow.total_price}`);
    assert(orderRow.status === 'pending', `orders.status 应为 pending，实际为 ${orderRow.status}`);
    assert(itemRows.length === 2, `order_items 条数异常，期望 2，实际 ${itemRows.length}`);

    const itemA = itemRows.find((i) => i.product_id === productAId);
    const itemB = itemRows.find((i) => i.product_id === productBId);
    assert(itemA && Number(itemA.price) === 99.5, `order_items 商品A price 快照异常: ${itemA?.price}`);
    assert(itemB && Number(itemB.price) === 15.2, `order_items 商品B price 快照异常: ${itemB?.price}`);
    assert(productARow.stock === 18, `products 商品A stock 异常，期望 18，实际 ${productARow.stock}`);
    assert(productBRow.stock === 7, `products 商品B stock 异常，期望 7，实际 ${productBRow.stock}`);
    assert(cartAfterRows.length === 0, 'cart_items 未清除本次下单项');

    // ========== 超卖与回滚测试 ==========
    const [cartCResult] = await pool.execute(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productCId, 2]
    );
    const cartCId = Number(cartCResult.insertId);

    await pool.execute('UPDATE products SET stock = ? WHERE id = ?', [1, productCId]);

    const [[ordersBeforeRollbackCount]] = await pool.execute(
      'SELECT COUNT(*) AS c FROM orders WHERE user_id = ?',
      [userId]
    );

    const failCreateRes = await requestJson(`${BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        address_id: addressId,
        cart_item_ids: [cartCId],
      }),
    });

    assert(failCreateRes.status === 400, `超卖场景应报 400，实际 ${failCreateRes.status}`);

    const [[ordersAfterRollbackCount]] = await pool.execute(
      'SELECT COUNT(*) AS c FROM orders WHERE user_id = ?',
      [userId]
    );
    const [[productCAfterRollback]] = await pool.execute('SELECT stock FROM products WHERE id = ? LIMIT 1', [
      productCId,
    ]);
    const [[cartCAfterRollback]] = await pool.execute(
      'SELECT id, quantity FROM cart_items WHERE id = ? LIMIT 1',
      [cartCId]
    );

    assert(
      ordersAfterRollbackCount.c === ordersBeforeRollbackCount.c,
      '回滚失败：出现了不应新增的订单记录'
    );
    assert(productCAfterRollback.stock === 1, '回滚失败：库存被错误修改');
    assert(cartCAfterRollback && cartCAfterRollback.quantity === 2, '回滚失败：购物车项被错误清除');

    // ========== 取消订单与库存回退测试 ==========
    const cancelRes = await requestJson(`${BASE_URL}/api/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    });

    assert(cancelRes.status === 200, `取消订单失败: ${JSON.stringify(cancelRes.data)}`);

    const [[cancelledOrderRow]] = await pool.execute('SELECT status FROM orders WHERE id = ? LIMIT 1', [orderId]);
    const [[productAAfterCancel]] = await pool.execute('SELECT stock FROM products WHERE id = ? LIMIT 1', [
      productAId,
    ]);
    const [[productBAfterCancel]] = await pool.execute('SELECT stock FROM products WHERE id = ? LIMIT 1', [
      productBId,
    ]);

    assert(cancelledOrderRow.status === 'cancelled', '订单状态未更新为 cancelled');
    assert(productAAfterCancel.stock === 20, `取消后商品A库存未回退，实际 ${productAAfterCancel.stock}`);
    assert(productBAfterCancel.stock === 10, `取消后商品B库存未回退，实际 ${productBAfterCancel.stock}`);

    console.log('✅ 压力测试完成，结果如下：');
    console.log(
      JSON.stringify(
        {
          normal_order_test: {
            order_id: orderId,
            orders_total_price: orderRow.total_price,
            order_status: orderRow.status,
            order_items_snapshot: itemRows,
            product_stock_after_order: {
              [productAId]: productARow.stock,
              [productBId]: productBRow.stock,
            },
            cart_items_cleared: true,
          },
          rollback_test: {
            response_status: failCreateRes.status,
            response_body: failCreateRes.data,
            orders_count_before: ordersBeforeRollbackCount.c,
            orders_count_after: ordersAfterRollbackCount.c,
            product_stock_after_failed_order: productCAfterRollback.stock,
            cart_item_preserved: cartCAfterRollback,
          },
          cancel_order_test: {
            response_status: cancelRes.status,
            order_status_after_cancel: cancelledOrderRow.status,
            restored_stock: {
              [productAId]: productAAfterCancel.stock,
              [productBId]: productBAfterCancel.stock,
            },
          },
        },
        null,
        2
      )
    );
  } finally {
    connection.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error('❌ 压力测试失败:', error.message);
  process.exit(1);
});
