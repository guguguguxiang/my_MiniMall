# 迷你商城系统 V1.0 - 技术架构设计 (TECH_DESIGN)

## 1. 架构概述 (Architecture Overview)

本项目采用标准的**前后端分离 (Client-Server)** 架构。

- **前端 (Client)**：负责页面路由、UI 渲染、状态管理（特别是购物车全局状态）以及与用户的交互。通过 HTTP 请求调用后端 RESTful API。
- **后端 (Server)**：作为纯粹的 API 供给方，负责复杂的电商业务逻辑处理（如并发库存扣减、事务处理）、数据校验、权限拦截以及与 MySQL 数据库的持久化交互。

## 2. 技术栈选型 (Technology Stack)

### 2.1 前端技术栈 (Frontend)

- **核心框架**：React 18 + TypeScript + Vite
- **路由管理**：React Router v6
- **全局状态**：React Context
  - `AuthContext`：用于管理用户登录态及鉴权。
  - `CartContext`：**[商城核心]** 用于全局管理购物车商品数量、总价计算，并与后端保持同步。
- **网络请求**：Axios (统一封装，支持请求/响应拦截器，自动携带 Token)
- **CSS 方案**：Tailwind CSS (响应式设计，便于实现商品网格列表和各类卡片 UI)
- **核心功能包**：
  - `lucide-react`：统一的 SVG 图标库（用于购物车、用户中心、订单状态图标）。
  - `clsx` 或 `tailwind-merge`：用于动态拼接 Tailwind 类名（如不同订单状态的颜色区分）。
  - `date-fns` 或 `dayjs`：轻量级日期格式化工具（用于订单创建时间的展示）。

### 2.2 后端技术栈 (Backend)

- **核心框架**：Node.js + Express
- **数据库**：MySQL 8.0+ (字符集 `utf8mb4`)
- **数据库驱动**：`mysql2`
  - 强制使用 Promise API 和参数化查询（防范 SQL 注入）。
  - **[商城核心]** 强依赖 `connection.beginTransaction()` 进行**数据库事务**控制，确保下单流程的数据一致性。
- **安全与认证**：
  - `jsonwebtoken`：签发与验证 JWT Token。
  - `bcryptjs`：密码单向哈希加密（Salt Rounds 建议设置为 10）。
  - `cors`：处理跨域资源共享。
- **数据校验**：`zod` 或 `joi`（用于在接口层严格校验商品数量、价格防篡改等）。
- **环境变量**：`dotenv`

## 3. 目录结构规范 (Directory Structure)

项目根目录分为 `/frontend` 和 `/backend` 两个独立的工作区。由于电商逻辑相对复杂，后端建议采用典型的三层架构（路由、控制器、服务层）进行解耦。

### 3.1 前端目录结构 (`/frontend`)

Plaintext

```
frontend/
├── public/                # 静态资源 (favicon 等)
├── src/
│   ├── assets/            # 本地图片/公共样式 (包含你提到的 IMG 文件夹中的商品主图)
│   ├── components/        # 全局复用组件 
│   │   ├── layout/        # Header, Footer, Sidebar
│   │   ├── common/        # Button, Input, Modal (弹窗)
│   │   └── business/      # ProductCard (商品卡片), CartItem (购物车项)
│   ├── context/           # 状态管理 
│   │   ├── AuthContext.tsx # 登录态管理
│   │   └── CartContext.tsx # 购物车全局状态管理
│   ├── hooks/             # 自定义 Hooks (useCart, useDebounce 等)
│   ├── pages/             # 路由页面 
│   │   ├── Home/          # 首页 (商品列表)
│   │   ├── Product/       # 商品详情页 (ProductDetail)
│   │   ├── Cart/          # 购物车页
│   │   ├── Checkout/      # 结算确认页 (选择地址、提交订单)
│   │   ├── Order/         # 我的订单 (OrderList, OrderDetail)
│   │   ├── Profile/       # 个人中心 (包含地址管理)
│   │   └── Auth/          # 登录/注册页 (Login, Register)
│   ├── router/            # 路由配置与 ProtectedRoute 鉴权组件
│   ├── types/             # TypeScript 类型定义 (user.ts, product.ts, cart.ts, order.ts)
│   ├── utils/             # 工具函数 (http.ts, formatPrice.ts 等)
│   ├── App.tsx            # 根组件
│   └── main.tsx           # 入口文件
├── .env                   # 前端环境变量 (VITE_API_BASE_URL)
├── tailwind.config.js     # Tailwind 配置
└── vite.config.ts         # Vite 配置
```

### 3.2 后端目录结构 (`/backend`)

Plaintext

```
backend/
├── src/
│   ├── config/            # 配置文件 (db.js 数据库连接池, env 配置)
│   ├── controllers/       # 控制器层 (处理 HTTP 请求与响应，解析参数)
│   │   ├── userController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── addressController.js
│   │   └── orderController.js
│   ├── services/          # 服务层 (处理核心业务逻辑，特别是下单事务处理)
│   │   └── orderService.js # 封装复杂的创建订单逻辑 (事务开启、扣库存、写订单、清购物车)
│   ├── routes/            # 路由层 (定义 API 路径并绑定控制器)
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── addressRoutes.js
│   │   └── orderRoutes.js
│   ├── middlewares/       # 中间件
│   │   ├── authMiddleware.js # JWT 校验，解析 user_id
│   │   └── errorMiddleware.js# 全局错误捕获处理
│   ├── utils/             # 工具类 (如生成唯一订单号 generateOrderNo.js)
│   └── index.js           # Express 应用入口文件
├── .env                   # 后端环境变量 (DB 账号密码、JWT_SECRET、端口号)
└── package.json
```