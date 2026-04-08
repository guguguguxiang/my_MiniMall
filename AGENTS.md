# Cursor AI Agent 开发准则 (Mini Mall Full-Stack)

## 1. 核心架构与业务分层约束 (Architecture & Business Constraints)

- **前后端严格分离**：保持 `/frontend` 和 `/backend` 独立。严禁在前端直连数据库，严禁在后端生成 HTML/DOM 结构。
- **后端三层架构 (Controller-Service-Model) [核心]**：除了基本的路由和控制器，**必须引入 Service (服务层)**。特别是“创建订单”这种涉及多表操作的复杂逻辑，绝对不允许写在 Controller 中。Controller 只负责接收参数和返回结果，核心计算与数据库调度必须下沉到 Service 层。
- **前端 UI 纯粹性**：拒绝引入庞大的 UI 组件库（如 Ant Design、Element）。所有页面（包含商品网格、购物车列表、收货地址表单）强制基于原生 HTML 标签配合 Tailwind CSS 手写，可结合 `lucide-react` 使用 SVG 图标。
- **全局状态管理 (Cart State)**：前端必须实现一个 `CartContext` 来全局管理购物车状态，确保跨页面（首页、详情页、导航栏角标）的购物车商品数量和总价实时同步。

## 2. 数据与接口流转准则 (Data & API Management)

- **统一 Axios 实例与 Token 拦截**：前端必须封装统一的 Axios 实例。请求拦截器自动注入 `Authorization: Bearer <token>`；响应拦截器全局捕获 401 错误，并静默清理本地缓存后重定向至 `/login`。
- **严格类型与零 Any 原则 (TypeScript)**：前后端交互必须定义严谨的 TS 接口（如 `Product`, `CartItem`, `Order`）。后端返回格式强制统一为 `{ code: 0, message: 'success', data: {...} }`。
- **绝对禁止参数篡改的防线**：前端传来的价格 (`price`) 仅作展示参考，**后端在生成订单时，必须以数据库中查询到的最新商品价格为准进行计算**，严禁直接使用前端传入的金额数据。
- **参数化查询 (防 SQL 注入)**：后端使用 `mysql2` 时，所有 SQL 语句强制使用 `?` 占位符和参数数组绑定，绝对禁止使用 ES6 字符串模板（`${}`）拼接 SQL。

## 3. 视觉与交互规范 (Visual UI Rules)

- **现代电商极简视觉（参考原型图）**：页面背景以纯白或极浅灰为主。商品卡片采用无边框或极浅阴影设计，突出商品主图。价格文字（如 `¥199`）和营销标签（如“新品”、“特价”）使用品牌强调色（如红色/橙色，如 `text-red-500`）。
- **商品列表响应式网格**：首页商品展示必须使用 CSS Grid 布局 (`grid-cols-2 md:grid-cols-3 lg:grid-cols-4`)，确保在手机端和 PC 端均有良好的浏览体验。
- **微交互反馈 (Micro-interactions)**：
  - 商品卡片必须具备平滑的悬停放大或阴影加深动效 (`hover:-translate-y-1 hover:shadow-lg transition-all duration-300`)。
  - 购物车数量增减按钮必须有禁用态 (`disabled:opacity-50 disabled:cursor-not-allowed`)，以防止库存不足或数量小于 1 时的无效点击。

## 4. 特殊安全与电商业务约束 (Security & E-commerce Rules) **[高危红线]**

- **数据库事务强制要求 (DB Transactions)**：
  - **创建订单接口 (`POST /api/orders`) 必须包裹在 MySQL 事务中。**
  - 执行顺序必须是：开启事务 -> 写订单主表 -> 写订单商品详情表 -> **扣减商品库存** -> 清除购物车对应项 -> 提交事务（任何一步报错必须回滚 Rollback）。
- **库存并发防超卖机制 (Anti-overselling)**：扣减库存的 SQL 语句必须具备乐观锁兜底机制，例如 `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`，绝对不允许库存出现负数。
- **订单价格快照 (Price Snapshot)**：将购物车商品转入订单商品详情表 (`order_items`) 时，**必须硬编码保存当时的购买单价 (price)**。严禁只存 `product_id`，防止未来商品改价导致历史订单金额变化。
- **合法性校验**：后端对于加入购物车、修改数量、创建订单等接口，必须严密校验参数，确保 `quantity` > 0 且为整数，防止负数逻辑漏洞。
- **密码与环境安全**：密码强制使用 `bcryptjs` 加盐 Hash。敏感配置（DB 配置、JWT Secret）强制通过 `.env` 读取。

## 5. 代码质量与交付规范 (Code Quality)

- **全局异常拦截**：Express 后端必须包含全局 Error Handling Middleware。对于事务失败、库存不足、参数校验不通过等业务错误，需返回明确的 400 JSON 提示；对于未捕获的系统异常，返回 500 JSON 并将错误信息记录到控制台，确保 Node 进程不崩溃。
- **关键核心逻辑注释**：必须在以下几个节点用简明的中文写清注释：
  - `OrderService` 中创建订单的整个事务生命周期。
  - 并发扣减库存的 SQL 逻辑处。
  - JWT 签发与验证的鉴权中间件处。