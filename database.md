# 迷你商城数据库设计 (Mini Mall Database Design)

本文档定义了迷你商城 V1.0 的关系型数据库核心表结构。为了配合后续的 Cursor AI Agent 开发，所有表结构均已标注了推荐的数据类型及业务约束。

## 1. 全局设计规范

- **主键 (PK)**：所有表均采用自增 `INT` 或 `BIGINT` 作为主键 `id`。
- **时间戳**：所有表建议包含 `created_at` (创建时间) 和 `updated_at` (更新时间)，方便追溯数据变更。
- **金额字段**：所有涉及金额（如单价、总价）的字段，**严禁使用 Float/Double**，必须使用 `DECIMAL(10,2)` 确保精度。
- **数量与库存字段**：必须使用 `INT UNSIGNED`（无符号整数），从数据库层面硬性防止出现负数库存或负数购买量。

------

## 2. 数据表结构明细

### 2.1 用户表 (`users`)

存储系统用户的基本信息及登录凭证。

| **字段名**   | **数据类型** | **约束**                            | **说明**                           |
| ------------ | ------------ | ----------------------------------- | ---------------------------------- |
| `id`         | INT          | PK, AUTO_INCREMENT                  | 用户唯一标识                       |
| `username`   | VARCHAR(50)  | NOT NULL, UNIQUE                    | 用户名（要求唯一）                 |
| `email`      | VARCHAR(100) | NOT NULL, UNIQUE                    | 邮箱（要求唯一，用于登录/找回）    |
| `password`   | VARCHAR(255) | NOT NULL                            | 登录密码（必须经 bcrypt 加密存储） |
| `avatar`     | VARCHAR(255) | DEFAULT NULL                        | 用户头像 URL                       |
| `created_at` | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP           | 注册时间                           |
| `updated_at` | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP ON UPDATE | 更新时间                           |

### 2.2 商品表 (`products`)

存储商城的商品详细信息及实时库存。

| **字段名**    | **数据类型**  | **约束**                            | **说明**                       |
| ------------- | ------------- | ----------------------------------- | ------------------------------ |
| `id`          | INT           | PK, AUTO_INCREMENT                  | 商品唯一标识                   |
| `name`        | VARCHAR(100)  | NOT NULL                            | 商品名称                       |
| `description` | TEXT          | DEFAULT NULL                        | 商品详细描述                   |
| `price`       | DECIMAL(10,2) | NOT NULL                            | 当前售价                       |
| `stock`       | INT UNSIGNED  | NOT NULL, DEFAULT 0                 | **实时库存（无符号，防负数）** |
| `images`      | JSON          | NOT NULL                            | 商品图片 URL 数组（JSON 格式） |
| `category`    | VARCHAR(50)   | NOT NULL                            | 商品分类（如：服饰、数码）     |
| `created_at`  | TIMESTAMP     | DEFAULT CURRENT_TIMESTAMP           | 创建时间                       |
| `updated_at`  | TIMESTAMP     | DEFAULT CURRENT_TIMESTAMP ON UPDATE | 更新时间                       |

### 2.3 购物车表 (`cart_items`)

存储用户暂存的待购买商品信息。

| **字段名**   | **数据类型** | **约束**                  | **说明**             |
| ------------ | ------------ | ------------------------- | -------------------- |
| `id`         | INT          | PK, AUTO_INCREMENT        | 购物车项记录 ID      |
| `user_id`    | INT          | NOT NULL, INDEX           | 关联 `users.id`      |
| `product_id` | INT          | NOT NULL, INDEX           | 关联 `products.id`   |
| `quantity`   | INT UNSIGNED | NOT NULL, DEFAULT 1       | 购买数量（最小为 1） |
| `created_at` | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | 加入购物车时间       |

> **业务约束：** 同一个用户加入同一个商品时，不应新增记录，而是更新现有记录的 `quantity`。可以通过在 `(user_id, product_id)` 上建立联合唯一索引 (Unique Key) 来辅助控制。

### 2.4 收货地址表 (`addresses`)

存储用户的收货地址簿。

| **字段名**   | **数据类型** | **约束**                  | **说明**                      |
| ------------ | ------------ | ------------------------- | ----------------------------- |
| `id`         | INT          | PK, AUTO_INCREMENT        | 地址记录 ID                   |
| `user_id`    | INT          | NOT NULL, INDEX           | 关联 `users.id`               |
| `name`       | VARCHAR(50)  | NOT NULL                  | 收货人姓名                    |
| `phone`      | VARCHAR(20)  | NOT NULL                  | 联系电话                      |
| `province`   | VARCHAR(50)  | NOT NULL                  | 省份                          |
| `city`       | VARCHAR(50)  | NOT NULL                  | 城市                          |
| `district`   | VARCHAR(50)  | NOT NULL                  | 区/县                         |
| `detail`     | VARCHAR(255) | NOT NULL                  | 详细地址（街道/门牌号）       |
| `is_default` | BOOLEAN      | NOT NULL, DEFAULT FALSE   | 是否为默认地址 (0: 否, 1: 是) |
| `created_at` | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | 创建时间                      |

### 2.5 订单主表 (`orders`)

存储用户下单后的整体订单摘要信息。

| **字段名**    | **数据类型**    | **约束**                            | **说明**                                                     |
| ------------- | --------------- | ----------------------------------- | ------------------------------------------------------------ |
| `id`          | INT             | PK, AUTO_INCREMENT                  | 订单记录内部 ID                                              |
| `order_no`    | VARCHAR(50)     | NOT NULL, UNIQUE                    | 业务订单号（如时间戳+随机数），用于对外展示                  |
| `user_id`     | INT             | NOT NULL, INDEX                     | 关联 `users.id`                                              |
| `address_id`  | INT             | NOT NULL                            | 关联 `addresses.id` (记录发货去向)                           |
| `total_price` | DECIMAL(10,2)   | NOT NULL                            | 订单最终总价                                                 |
| `status`      | ENUM 或 VARCHAR | NOT NULL                            | 状态：`pending`(待支付), `paid`(已支付), `shipped`(已发货), `completed`(已完成), `cancelled`(已取消) |
| `created_at`  | TIMESTAMP       | DEFAULT CURRENT_TIMESTAMP           | 下单时间                                                     |
| `updated_at`  | TIMESTAMP       | DEFAULT CURRENT_TIMESTAMP ON UPDATE | 状态更新时间                                                 |

### 2.6 订单商品详情表 (`order_items`)

存储订单包含的具体商品快照信息（1对多关联主订单）。

| **字段名**   | **数据类型**  | **约束**           | **说明**                         |
| ------------ | ------------- | ------------------ | -------------------------------- |
| `id`         | INT           | PK, AUTO_INCREMENT | 详情记录 ID                      |
| `order_id`   | INT           | NOT NULL, INDEX    | 关联 `orders.id`                 |
| `product_id` | INT           | NOT NULL           | 关联 `products.id`               |
| `quantity`   | INT UNSIGNED  | NOT NULL           | 购买数量                         |
| `price`      | DECIMAL(10,2) | NOT NULL           | **下单时的商品单价（快照数据）** |

------

## 3. 核心业务与架构约束 (Agent 需特别注意)

1. **订单价格快照原则 (Price Snapshot)**：

   在写入 `order_items` 表时，`price` 字段**绝对不能**留空或引用前端传来的数据。必须在后端查询 `products` 表获取当前最新价格并固化到 `order_items.price` 中。这保证了即使未来商品涨价或降价，历史订单的金额永远不会改变。

2. **防超卖并发控制 (Anti-Overselling)**：

   创建订单时，对 `products.stock` 的扣减必须具备防超卖机制。使用乐观锁 SQL 语句：`UPDATE products SET stock = stock - quantity WHERE id = ? AND stock >= quantity`。

3. **强事务一致性 (Transactions)**：

   “创建订单”涉及主表写入、详情表写入、扣减库存、清理购物车四个步骤。这四步必须包裹在一个完整的 MySQL Transaction (`BEGIN`, `COMMIT`, `ROLLBACK`) 中。

4. **默认地址唯一性保障**：

   新增或更新某条地址为默认 (`is_default = true`) 时，必须先在同一个 `user_id` 范围内执行 `UPDATE addresses SET is_default = false WHERE user_id = ?`，以保证单一默认值。