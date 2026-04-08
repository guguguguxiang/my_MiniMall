![image-20260408110732179](./readme.assets/image-20260408110732179.png)

![image-20260408110741623](./readme.assets/image-20260408110741623.png)

## 1前期准备

这个与前面两个项目有所不同 需要用数据库所以可以手动在项目根目录创建database.md（里面填写数据库设计说明）

终端指令初始化git仓库 --- 大模型辅助编写prd文档和TECH_DESIGN.md和 AGENTS.md 文件

## 3开始编写

1）与 AI 对话开发后端

第一步，初始化后端与数据库连接

```
@database.md @TECH_DESIGN.md @PRD.md @AGENTS.md
你好，我们现在要开始开发一个全栈迷你商城项目。请帮我完成【后端项目初始化】和【数据库连接层】的搭建。严格遵守以下要求：

1. 目录结构：在当前根目录下创建一个 `backend` 文件夹，所有的后端代码都必须放在这个文件夹内。
2. 依赖安装：初始化 package.json，并安装 express, mysql2, dotenv, cors, bcryptjs, jsonwebtoken。安装 nodemon 作为开发依赖，并配置 dev 启动脚本。
3. 数据库初始化脚本：根据我提供的 database.md 文件，在 backend 目录下生成一个 `init_db.sql` 文件，包含创建数据库（如果不存在）和所有 6 张表的完整 SQL 语句。请确保加上字符集 utf8mb4。
4. 数据库连接池：在 `backend/src/config/db.js` 中，使用 mysql2/promise 创建一个数据库连接池。从 `.env` 文件中读取数据库配置（DB_HOST, DB_USER, DB_PASSWORD, DB_NAME）。
5. 基础 Server：创建 `backend/src/index.js`，初始化 Express 实例，配置好 CORS 和 JSON 解析中间件，并提供一个测试路由 `GET /api/health` 返回 { message: 'Server is running' }。
6. 环境变量：在 backend 目录下生成一个 `.env.example` 文件，列出需要的环境变量。
```



```
Cursor 生成完代码后，请检查并执行以下操作：

检查文件结构：是否成功创建了 backend 文件夹，并且里面有 src/config/db.js、src/index.js、init_db.sql、package.json 等文件？

配置环境变量：复制 backend/.env.example 并重命名为 backend/.env，将其中的数据库账号、密码、数据库名（如 mini_mall）改成你本地真实的 MySQL 配置。

执行 SQL 脚本：打开你本地的 MySQL 客户端（如 Navicat、DBeaver 或终端），运行 Cursor 生成的 init_db.sql 脚本，确保 6 张表在你的数据库中创建成功。（可以cursor来做）

启动测试：在终端进入 backend 目录（cd backend），运行 npm run dev。然后打开浏览器访问 http://localhost:3000/api/health（端口看你的具体配置），看看是否返回 Server is running。
```





```
检查 Cursor 是否按照要求建好了 /backend 文件夹和里面的目录。

打开 /backend/.env 文件，把里面的数据库账号密码改成你本地电脑上真实的 MySQL 账号和密码。

在 Cursor 的终端（Terminal）里，进入 backend 目录（输入 cd backend）。

运行 npm run init_db 命令。
```

运行完命令成功创建

![image-20260407204446708](./项目笔记.assets/image-20260407204446708.png)

==有一步失败了 输入npm run init_db 一直报错 好像是因为我.env文件复制上一个项目里面数据库名称没改导致的==



第二步，开发用户认证与异常处理：

指令

```
@backend @TECH_DESIGN.md @PRD.md @AGENTS.md
我们在上一步已经搭建好了 Express 基础框架和数据库连接。现在请帮我完成【用户认证模块】和【全局异常处理】的开发。严格遵守以下要求：

1. 全局异常处理中间件：
   - 在 `backend/src/middlewares/errorMiddleware.js` 中创建一个统一的错误处理中间件。
   - 它可以捕获异步或同步抛出的错误，返回标准 JSON 格式：`{ code: 1, message: err.message || '服务器内部错误' }`。
   - 在 `backend/src/index.js` 中，将其挂载到所有路由的最后面。同时引入 `express-async-errors` 库（请通过 npm 安装它）以自动捕获 Promise 异常。

2. JWT 鉴权中间件：
   - 在 `backend/src/middlewares/authMiddleware.js` 中创建鉴权拦截器。
   - 提取请求头中的 `Authorization: Bearer <token>`，使用 `jsonwebtoken` 验证。
   - 如果校验失败，返回 401 状态码。如果成功，将解析出的用户信息挂载到 `req.user` 上，并调用 next()。

3. 用户控制器：
   - 在 `backend/src/controllers/userController.js` 中实现注册和登录逻辑。
   - 注册接口 (`register`)：接收 username, email, password。查询邮箱是否已被注册。必须使用 `bcryptjs` 对密码进行加盐哈希（10 rounds），然后使用参数化查询 (`?` 占位符) 存入数据库。
   - 登录接口 (`login`)：接收 email, password。比对邮箱和 `bcrypt.compare` 校验密码。校验通过后，使用 `jsonwebtoken` 签发 Token，包含用户的 `id`。
   - 接口返回格式统一为：`{ code: 0, message: 'success', data: {...} }`。

4. 路由配置：
   - 创建 `backend/src/routes/userRoutes.js`，定义 `POST /register` 和 `POST /login`。
   - 在 `backend/src/index.js` 中将该路由挂载到 `/api/users` 前缀下。
```





==出现错误 后端npm run dev 启动不了  好像是前面那个项目端口占用重复了**端口 3000 已经被占用了**。上个项目的每次关闭开发服务时，在终端里按 **`Ctrl + C`** 并等待进程完全退出，再关窗口。==

```
PS E:\github_my\gu_Obsibian_biji\my_MiniMall\backend> netstat -ano | findstr :3000
  TCP    0.0.0.0:3000           0.0.0.0:0              LISTENING       4848
  TCP    [::]:3000              [::]:0                 LISTENING       4848
PS E:\github_my\gu_Obsibian_biji\my_MiniMall\backend> 
```



自己验证

```
检查环境变量：打开 backend/.env 文件，确保 Cursor 帮你加了一行 JWT_SECRET=随便写一串复杂的英文字母和数字（如果没有，请手动加上）。

测试注册接口：
使用 Postman、Apifox 或者 VS Code 的 Thunder Client 插件，向 http://localhost:3000/api/users/register 发送一个 POST 请求，Body 选择 JSON 格式：

JSON
{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
}
检查返回结果是否为成功。

检查数据库密码加密：
打开你的 MySQL 客户端，查看 users 表，确保刚刚注册的用户的 password 字段是一串很长的乱码（形如 $2a$10$...），绝对不能是明文的 password123。

测试登录接口：
向 http://localhost:3000/api/users/login 发送 POST 请求：

JSON
{
    "email": "test@example.com",
    "password": "password123"
}
检查返回结果的 data 中是否包含了一串 token 字符串。
```

下面是博客的  个人商城也同理

测试post 成功并且数据库添加了数据

![image-20260403120051463](./项目笔记.assets/image-20260403120051463.png)

![image-20260403120405926](./项目笔记.assets/image-20260403120405926.png)

测试登录接口也可以

![image-20260403120637438](./项目笔记.assets/image-20260403120637438.png)

第三步：开发商品模块（列表与详情）

```
@PRD.md @TECH_DESIGN.md @AGENTS.md @database.md @backend 
我们现在进行第三步：开发【商品模块】的后端接口。请严格遵循 @AGENTS.md 中的分层架构规范，帮我完成以下开发：

1. 商品控制器：
   - 在 `backend/src/controllers/productController.js` 中编写逻辑。
   - `getProducts`：获取商品列表。支持分页（默认 page=1, pageSize=10）。支持按 `category` 筛选。需要计算并返回总数据量 (total)。
   - `getProductById`：获取商品详情。根据 id 查询，如果找不到返回 404 错误。返回的数据中，需要将 `images` 字段从 JSON 字符串正确解析为数组。

2. 路由配置：
   - 创建 `backend/src/routes/productRoutes.js`。
   - 定义公开路由 `GET /` (对应 getProducts) 和 `GET /:id` (对应 getProductById)。
   - 在 `backend/src/index.js` 中将该路由挂载到 `/api/products` 前缀下。

3. 规范要求：
   - 所有的返回格式必须符合 @TECH_DESIGN.md 要求的 `{ code: 0, message: 'success', data: {...} }`。
   - 必须使用 `?` 进行参数化查询。
   - 这两个接口是公开访问的，不需要经过鉴权中间件。
```

这下面是博客的测试

等 Cursor 写完代码并保存后，确保你的终端里 `npm run dev` 还在运行（nodemon 会自动帮你重启服务）。接着，请打开你的 API 测试工具（Postman/Thunder Client），按顺序做以下 4 个测试：

**测试 1：获取 Token**

- 请求：POST `/api/auth/login` (用你之前注册的账号密码登录)。
- 动作：在返回的 JSON 里找到 `token` 字段，把它复制下来。

**测试 2：发布一篇文章 (需鉴权)**

- 请求：POST `/api/posts`

- 头部 (Headers)：添加一行 `Authorization`，值填 `Bearer 刚才复制的token`（注意 Bearer 和 token 之间有个空格）。

- 载荷 (Body / JSON)：

  JSON

  ```
  {
    "title": "我的第一篇博客",
    "content": "这是使用 Vibe Coding 开发的第一篇测试文章！",
    "category_id": 1,
    "tags": ["测试", "AI"]
  }
  ```

  *(注：如果你数据库里 `categories` 表是空的，可能会报外键约束错误。你可以先手动去数据库可视化工具里给 categories 表加一条数据，比如 id=1, name='技术')*

**测试 3：获取文章列表 (公开)**

- 请求：GET `/api/posts?page=1&pageSize=10`
- 期望：应该能看到你刚刚发布的那篇文章的数据，以及 `total` 总数。

**测试 4：获取文章详情 (公开)**

- 请求：GET `/api/posts/1` (假设刚才生成的文章 ID 是 1)。
- 期望：能拿到完整内容。你可以再发一次这个请求，看看数据库里这条文章的 `views` 浏览次数是不是自动增加了！

如果这几个测试都顺畅通过了，**恭喜你，后端的全部核心业务已经杀青了！**



```
准备测试数据：因为目前的商品表是空的，你需要先往 MySQL 的 products 表里手动造一两条数据。
你可以直接在 MySQL 客户端执行这个 SQL 插入一条测试数据（注意这里的 images 是个 JSON 数组，你可以用你 IMG 文件夹里的图片名字）：

SQL
INSERT INTO products (name, description, price, stock, images, category) 
VALUES ('测试商品A', '这是一个很棒的测试商品', 199.00, 100, '["product1.jpg"]', '数码');
测试列表接口：
通过工具请求 GET http://localhost:3000/api/products?page=1&pageSize=10。检查返回的数据结构是否规范，是否包含分页信息和刚才插入的商品。

测试详情接口：
请求 GET http://localhost:3000/api/products/1（假设刚才插入的商品 ID 是 1）。检查能否正确返回详情，并且 images 字段是一个真正的数组，而不是字符串。
```



这四个测试类似上面登录注册测试

第四步：开发购物车与收货地址模块

```
@PRD.md @TECH_DESIGN.md @AGENTS.md @database.md @backend 
我们进入第四步：开发【购物车】与【收货地址】模块。这两个模块都需要登录鉴权。请严格执行以下任务：

1. 购物车模块 (Cart)：
   - 创建 `backend/src/controllers/cartController.js`。
   - `addToCart` (POST /api/cart)：
     * 接收 product_id 和 quantity。
     * 逻辑：先检查商品是否存在及库存是否充足。
     * 如果该用户购物车已有该商品，则数量累加；否则新增记录。
     * 再次检查累加后的总数是否超过库存。
   - `getCart` (GET /api/cart)：查询当前用户的购物车，需 JOIN 商品表获取名称、价格、图片。
   - `updateCart` (PUT /api/cart/:id)：更新数量，需校验库存。
   - `deleteCart` (DELETE /api/cart/:id)：删除指定项。

2. 地址模块 (Address)：
   - 创建 `backend/src/controllers/addressController.js`。
   - `addAddress` (POST /api/addresses)：
     * 逻辑：如果用户勾选了 `is_default`，需先将该用户其他地址的 `is_default` 全部设为 false，确保唯一性。
   - `getAddresses` (GET /api/addresses)：获取列表，默认地址排在最前面。

3. 路由与鉴权：
   - 创建 `backend/src/routes/cartRoutes.js` 和 `backend/src/routes/addressRoutes.js`。
   - 这两个路由下的所有接口必须挂载 @authMiddleware.js 进行 Token 校验。
   - 在 `backend/src/index.js` 中分别挂载到 `/api/cart` 和 `/api/addresses`。

请确保所有数据库操作使用参数化查询，返回格式遵循 @TECH_DESIGN.md。
```

```
这一步完成后，你的后端已经具备了“交易前”的所有数据准备。请进行以下检查：

Token 校验测试：

尝试不带 Authorization 请求头访问 GET /api/cart，检查是否被拦截并返回 401。

登录获取最新的 Token，放入 Header：Bearer <你的Token> 再次测试。

购物车逻辑检查：

重复添加测试：对同一个商品点击两次“加入购物车”，检查数据库 cart_items 表，应该是 quantity 字段增加了，而不是多了一条重复的记录。

库存溢出测试：尝试加入 99999 件商品（超过你数据库里的 stock），检查接口是否报错并提示库存不足。

地址逻辑检查：

默认地址切换：先添加一个地址 A 并设为默认。再添加地址 B 并设为默认。

检查数据库 addresses 表，确保地址 A 的 is_default 自动变成了 0（false）。

代码分层检查：

检查 backend/src/routes 里的代码是否非常简洁（只负责分发和鉴权）。

检查 backend/src/controllers 是否承担了参数校验和业务逻辑。
```

==后端写完了中途上传一下github 注意.env不要上传==  



```
找到项目根目录：打开你电脑上存放后端项目的文件夹，例如 E:\github_my\gu_Obsibian_biji\my_PersonalBlogSystem\backend。

创建 .gitignore 文件：在文件夹里新建一个文本文档，将它命名为 .gitignore。如果系统提示修改扩展名，点击“是”。

写入忽略规则：用记事本打开这个文件，在里面写上要忽略的文件或文件夹的名字，比如：

gitignore
# 忽略 backend 下的 .env 文件
backend/.env

# 忽略 node_modules（在任何层级）
node_modules/

# 其他你希望忽略的...
.DS_Store
Thumbs.db

# 忽略操作系统自动生成的垃圾文件
.DS_Store
Thumbs.db
按 Ctrl+S 保存并关闭文件。
```

我有个疑惑我的.env文件没有上传 别人需要运行我的仓库代码项目 是自己创建吗还是怎么说？

```
别人使用你的项目时的流程
克隆你的仓库：git clone <你的GitHub地址>

进入 backend 文件夹。

复制 .env.example 为 .env：

Windows：复制文件，重命名。

Mac/Linux：cp .env.example .env

编辑 .env，填入自己的数据库信息（比如自己的 MySQL 密码、自己生成的 JWT_SECRET）。

安装依赖：npm install

启动项目：npm run dev
```

第五步：开发订单模块与核心业务事务

```
@PRD.md @TECH_DESIGN.md @AGENTS.md @database.md @backend 
我们进入第五步，这是整个后端最核心的环节：开发【订单模块】。请严格遵循 @AGENTS.md 中的“高危红线”要求，采用 Controller-Service-Model 的分层架构来完成：

1. 订单服务层 (Service) -> 强事务控制：
   - 创建 `backend/src/services/orderService.js`。
   - 编写 `createOrder` 方法。接收参数：`user_id`, `address_id`, `cart_item_ids`（选中的购物车项ID数组）。
   - 【核心逻辑必须包裹在 MySQL Transaction 中】：
     1. 根据 `cart_item_ids` 查出购物车项以及关联的 `products` 最新单价和当前库存。
     2. 严格后端计算总价 (total_price)。
     3. 检查每一个商品的库存是否足够（stock >= quantity）。如果不足，抛出异常并触发 Rollback。
     4. 生成唯一订单号 order_no（时间戳 + 随机数）。
     5. 写入主订单表 `orders`，状态设为 `pending`。
     6. 遍历商品，写入 `order_items` 表，【必须】将当前的最新单价保存到 `price` 字段中（价格快照）。
     7. 执行防超卖扣减库存 SQL：`UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`。
     8. 从 `cart_items` 中删除本次已购买的记录。
     9. 全部成功则 Commit，任何一步报错必须 Rollback。

2. 订单控制器层 (Controller)：
   - 创建 `backend/src/controllers/orderController.js`。
   - `createOrder`：调用 Service 层的创建逻辑，处理参数接收和返回。
   - `getOrders`：获取当前用户的订单列表，支持按 `status` 筛选。按创建时间倒序。需同时查出订单包含的商品快照（一对多）。
   - `getOrderDetail`：获取订单详细信息（包含关联的收货地址信息和商品快照列表）。
   - `cancelOrder`：取消订单。只能取消 `pending` 状态的订单。更新状态为 `cancelled`，并【必须】恢复之前扣减的商品库存。

3. 路由与鉴权：
   - 创建 `backend/src/routes/orderRoutes.js`。
   - 所有接口必须使用 @authMiddleware.js 鉴权。
   - 在 `backend/src/index.js` 中挂载到 `/api/orders`。

请在 `orderService.js` 关键的事务、价格快照和扣减库存的地方，保留清晰的中文注释，说明意图。
```

```
第五步完成后的【验收清单】
这段代码生成后，请务必花时间仔细检查 backend/src/services/orderService.js 文件。这是整个系统的命脉所在。

请进行以下严苛的“压力测试”：

正常下单测试：

在购物车中准备好两条数据，调用 POST /api/orders（传入 address_id 和购物车的 id 列表）。

检查4张表：

orders 是否生成了总金额正确的记录？

order_items 中的 price 是否成功记录了购买时的单价？

products 中对应商品的 stock 是否正确减少了？

cart_items 中对应的记录是否被正确清除了？

超卖与回滚测试 (Rollback)：

手动把数据库里某件商品的库存改成 1。

在购物车里把该商品的购买数量改成 2。

尝试调用下单接口。

预期结果：接口应报错（如“库存不足”）。最重要的是去数据库检查：不能生成任何订单，库存不能变成负数，购物车数据也不能消失（即事务成功回滚）。

取消订单与库存回退测试：

调用 PUT /api/orders/:id/cancel 取消刚才成功创建的订单。

检查 orders 状态是否变为 cancelled。

检查 products 表，被扣掉的库存是否又加回来了。
```

2）与 AI 对话开发前端

第一步 前端项目初始化与底层架构

```
@PRD.md @TECH_DESIGN.md @AGENTS.md 
我们现在开始进行第六步：【前端项目初始化】与【底层架构搭建】。请严格遵循 @TECH_DESIGN.md 和 @AGENTS.md 的规范，执行以下操作：

1. 前端项目初始化：
   - 在当前项目根目录下，创建一个名为 `frontend` 的 Vite + React + TypeScript 项目。
   - 配置 `frontend/package.json`，安装必要的依赖：`react-router-dom`, `axios`, `lucide-react`, `clsx`, `tailwind-merge`。
   - 安装 Tailwind CSS 及相关依赖 (`tailwindcss`, `postcss`, `autoprefixer`)，并自动生成 `tailwind.config.js` 和 `postcss.config.js`。配置 Tailwind 以扫描 `src` 下的所有文件。
   - 在 `frontend/src/index.css` (或对应的主 css 文件) 中注入 Tailwind 的指令（@tailwind base, components, utilities）。

2. 环境变量：
   - 在 `frontend` 目录下创建 `.env` 文件，写入：`VITE_API_BASE_URL=http://localhost:3000/api`。

3. 统一网络请求 (Axios 封装)：
   - 创建 `frontend/src/utils/http.ts`。
   - 创建一个 axios 实例，`baseURL` 读取环境变量。
   - 请求拦截器：自动从 localStorage 读取 `token`，注入到 `Authorization: Bearer <token>`。
   - 响应拦截器：统一解构 `{ code, message, data }` 的数据结构。如果遇到 401 错误，清除本地 localStorage 的 user 和 token 数据，并重定向到 `/login`。

4. 全局状态与鉴权上下文 (AuthContext)：
   - 创建 `frontend/src/types/user.ts` 定义用户相关的 TS 接口。
   - 创建 `frontend/src/context/AuthContext.tsx`，使用 React Context 提供全局的 `user` 状态、`token` 状态以及 `login` 和 `logout` 方法。
   - 刷新页面时，应能从 localStorage 中恢复登录态。

5. 路由基础骨架 (Router)：
   - 创建 `frontend/src/router/index.tsx`，配置基于 `react-router-dom` 的浏览器路由 (BrowserRouter)。
   - 创建一个基础的页面级布局组件 `frontend/src/components/layout/MainLayout.tsx`（包含一个简单的占位 Header 和 Outlet 占位主内容区）。
   - 配置两个初始测试路由：`/` (渲染 "首页加载成功") 和 `/login` (渲染 "登录页加载成功")。
   - 在 `frontend/src/App.tsx` 中挂载 AuthProvider 和 Router。

请确保代码完全遵循 TypeScript 的严格模式，不使用 any。
```

自己输入这些网站路由看看能不那进去正常ok

```
第六步完成后的【验收清单】
这一步主要搭建了前端的脚手架，并没有花哨的页面，但它是后续所有界面的基础。Cursor 完成后，请执行以下检查：

处理图片：把你的商品图片移动到 frontend/public/ 目录下。

启动前端服务：

在终端进入前端目录：cd frontend

安装依赖（如果 Cursor 没帮你自动执行的话）：npm install

启动前端项目：npm run dev

检查浏览器展示：

访问 Vite 提供的本地地址（通常是 http://localhost:5173）。

页面应该能看到你写的占位文字（如“首页加载成功”），并且没有任何报错。

检查 Tailwind 是否生效：

看看页面的字体是否变成了 Tailwind 默认的无衬线字体，或者你在代码里随便加一个 <div className="bg-red-500 text-white p-4">测试</div>，看看是否有红底白字的样式。

检查后端的连通性准备：

确保你的后端服务（localhost:3000）依然在运行。我们下一步马上就要用到刚才配置的 http.ts 去拉取真实的商品数据了。
```

这是个人博客的

自己查看登录注册页面怎么样 然后实操一下

==最主要一个验证==

测试登录流程（最核心步骤）： 访问 http://localhost:5173/login（页面背景应该是你的另一张图）。 输入刚才注册的账号（testuser）和密码（123456）。 核心验证：点击登录后，系统应该会自动跳转到首页 /。 状态验证：按 F12 打开开发者工具，进入 Application (或 应用程序) 面板，查看 Local Storage 里是不是已经成功多出了 token 和 user 信息！这一步主要状态验证详细怎么操作

![image-20260404214022742](./项目笔记.assets/image-20260404214022742.png)

✅ 成功标志

- 登录跳转后，在 Local Storage 中能清楚看到 `token` 和 `user` 两行数据。
- 这证明前端登录请求成功收到后端返回的 token，并正确存储到了 localStorage。

第二步：前端首页、布局与商品展示

```
@PRD.md @TECH_DESIGN.md @AGENTS.md 
我们现在进行第七步：开发【前端主布局】、【首页商品列表】和【商品详情页】。请严格遵循 @TECH_DESIGN.md 和 @AGENTS.md 中的“视觉与 UI 规范”，拒绝庞大 UI 库，使用 Tailwind CSS 手写。

1. 全局主布局 (MainLayout):
   - 修改 `frontend/src/components/layout/MainLayout.tsx`。
   - 顶部导航栏 (Header)：包含 Logo（纯文本“极客商城”即可，使用 text-red-600 强调色）、居中的搜索框伪样式、右侧的“购物车”和“个人中心”图标（使用 lucide-react 的 ShoppingCart 和 User 图标）。背景纯白，底部加一条浅灰色边框 `border-b`。
   - 底部 (Footer)：简单的版权信息。
   - 中间内容区 (Outlet)：使用 `max-w-7xl mx-auto px-4 py-6` 限制最大宽度并居中。

2. 业务组件 (ProductCard):
   - 创建 `frontend/src/components/business/ProductCard.tsx`。
   - 接收一个 `Product` 类型的 props。
   - 视觉还原（参考现代极简电商 UI）：
     * 顶部是商品图，图片需要占满宽度并保持比例（`aspect-video` 或 `aspect-square`，`object-cover`）。
     * 下方是商品信息：包含红色的标签（如“特价”、“新品”，可以用简单的 span 模拟）、商品名称（超出一行省略 `truncate`）。
     * 最下方是红色的价格（如 `¥ 199`，字体加粗）和灰色的原价（可选）。
     * 交互动效：`hover:-translate-y-1 hover:shadow-lg transition-all duration-300`。
   - 点击整个卡片，通过 `react-router-dom` 的 `<Link>` 跳转到 `/product/${id}`。

3. 首页 (Home):
   - 修改 `frontend/src/pages/Home/index.tsx`。
   - 顶部加一个通栏的海报 Banner（可以使用一个带有渐变背景色的 div，里面写上“编程导航会员首发 / 限时特惠 ¥199”等字样模拟你提供的图片效果）。
   - 下方是“新品首发”标题。
   - 商品列表容器：使用 CSS Grid 布局 `grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6`。
   - 在 `useEffect` 中使用配置好的 `http.ts` 实例调用 `GET /api/products` 获取真实数据，遍历渲染 `ProductCard`。

4. 商品详情页 (ProductDetail):
   - 创建 `frontend/src/pages/Product/index.tsx`。
   - 获取路由参数 `id`，在 `useEffect` 中调用 `GET /api/products/:id` 获取详情。
   - 页面布局：PC端分为左右两列 (`grid md:grid-cols-2 gap-8`)。左侧展示主图，右侧展示：商品名称、描述、当前价格（红色大字）、**当前库存量**。
   - 底部放一个大大的“加入购物车”按钮（目前点击先 console.log('准备加入购物车')，下一步我们再接真实的购物车逻辑）。

请确保所有的 TS 类型定义准确，比如 `types/product.ts`。图片路径直接使用绝对路径（如 `/product1.jpg`，因为图片放在 public 下）。
```

```
第七步完成后的【验收清单】
这一步做完，你的商城“门面”就彻底立起来了！请回到浏览器（确保前后端都在运行）：

首页布局检查：

顶部导航栏是否整洁清晰？

首页是否有海报区域？

下面的商品是不是按照网格（Grid）排列的？当你把浏览器窗口缩小（模拟手机），它是否会自动变成每行 2 个商品？

数据与图片检查：

页面上展示的商品名称、价格，是否就是你在第三步插入数据库里的真实数据？

图片是否正常显示出来了？（如果不显示，检查一下数据库 images 里的文件名和你 frontend/public 里的文件名是否完全一致，比如 ["keyboard.jpg"] 对应 public/keyboard.jpg）。

交互与路由检查：

鼠标悬停在商品卡片上，是否会有一个微微上浮和阴影加深的流畅动画？

点击某一个商品，浏览器地址栏是否变成了 /product/1，并且成功进入了详情页？

详情页检查：

详情页是否正确展示了商品的价格和实时库存？
```







第三步：开发全局购物车状态与购物车管理页

```
@PRD.md @TECH_DESIGN.md @AGENTS.md @CartContext.tsx (如果还没创建就不用勾选) @AuthContext.tsx @http.ts
我们现在进行第八步：开发【全局购物车状态】与【购物车管理页面】。请严格遵循 @AGENTS.md 的业务逻辑要求：

1. 全局购物车上下文 (CartContext):
   - 创建 `frontend/src/context/CartContext.tsx`。
   - 状态管理：包含 `cartItems` 数组、`totalAmount` (总价)、`totalCount` (商品总件数)。
   - 核心方法：
     * `fetchCart`: 从后端 `GET /api/cart` 获取最新数据并同步到状态。
     * `addToCart`: 调用 `POST /api/cart`。成功后调用 `fetchCart` 刷新。需处理未登录跳转登录的逻辑。
     * `updateQuantity`: 调用 `PUT /api/cart/:id` 修改数量。
     * `removeItem`: 调用 `DELETE /api/cart/:id` 移除商品。
   - 初始化：当 `AuthContext` 中的用户登录成功后，自动执行一次 `fetchCart`。

2. 导航栏同步 (Header):
   - 修改 `frontend/src/components/layout/MainLayout.tsx`。
   - 让顶部的购物车图标能实时显示 `totalCount`（使用一个小红点数字角标 `badge`）。

3. 完善商品详情页交互:
   - 修改 `frontend/src/pages/Product/index.tsx`。
   - 为“加入购物车”按钮绑定 `CartContext` 中的 `addToCart` 方法。
   - 添加成功后，弹出简单的提示（可以使用浏览器原生的 `alert` 或简单的 `toast` 逻辑）。

4. 购物车页面 (CartPage):
   - 创建 `frontend/src/pages/Cart/index.tsx`。
   - 布局设计：
     * 列表展示购物车内的商品（图片、名称、单价、数量调节组件）。
     * 数量调节组件：点击“+”和“-”调用 `updateQuantity`。
     * 右侧或下方显示“结算小计”：包含总价和“去结算”按钮。
     * “去结算”按钮点击跳转到 `/checkout`。

请确保在调节数量时，处理好后端返回的库存不足错误，并给予用户提示。
```

```
第八步完成后的【验收清单】
这一步逻辑较多，请务必按顺序检查：

“加入购物车”连通性：

进入商品详情页，点击“加入购物车”。

检查 1：观察导航栏右侧的购物车图标，数字是否立刻加了 1？

检查 2：刷新页面，数字是否依然存在？（这证明了数据已成功存入后端数据库，且初始化时自动拉取了）。

购物车页面功能：

点击导航栏图标进入 /cart 页面。

数量调节：点击 “+” 号，总价是否实时更新？尝试把数量减到 1 以下，看看是否有限制（或者直接变成删除操作）。

删除操作：点击删除按钮，商品是否消失，且总价正确扣减？

异常处理：

故意找一个库存只有 5 件的商品，在购物车里尝试加到 6 件，看是否会弹出后端返回的“库存不足”提示。

未登录拦截：

退出登录，然后去商品详情页点“加入购物车”，系统是否正确引导你跳转到了 /login 页面？
```

第四步，开发结算中心、订单提交与订单列表

```
@PRD.md @TECH_DESIGN.md @AGENTS.md @database.md @AuthContext.tsx @CartContext.tsx @http.ts
我们进入第九步，也是业务闭环的最后一步：开发【结算页面】和【订单中心】。请严格执行以下任务：

1. 结算页面 (CheckoutPage):
   - 创建 `frontend/src/pages/Checkout/index.tsx`。
   - 布局与功能：
     * 地址选择区：展示用户的收货地址列表。如果没有地址，提示用户去“个人中心”添加；如果有多个，允许用户点击选择（选中态高亮）。
     * 商品清单区：列出当前购物车中准备结算的商品（图片、名称、单价、数量）。
     * 价格汇总：显示商品总价、运费（¥0.00）和最终实付金额。
     * 提交订单按钮：点击时调用后端 `POST /api/orders`。
   - 【关键交互】：提交订单时需显示 Loading 状态防止重复点击。下单成功后，必须调用 `CartContext` 的 `fetchCart` 清空本地购物车状态，并跳转到 `/orders` 页面。

2. 地址管理集成 (Profile/Address):
   - 在 `frontend/src/pages/Profile/Address.tsx` 中实现简易的地址添加表单。
   - 包含字段：收货人、手机号、省市区、详细地址、是否设为默认。
   - 调用 `POST /api/addresses` 保存地址。

3. 订单列表页 (OrderListPage):
   - 创建 `frontend/src/pages/Order/OrderList.tsx`。
   - 功能：调用 `GET /api/orders` 获取当前用户的所有订单。
   - 展现形式：按订单块展示。每个块包含：订单号、下单时间、状态（待支付/已取消等）、商品简要信息、总价。
   - 交互：待支付订单旁边显示“取消订单”按钮，点击调用 `PUT /api/orders/:id/cancel`。

4. 路由更新：
   - 在 `frontend/src/router/index.tsx` 中注册 `/checkout`、`/orders`、`/profile/address` 等路由。
   - 确保这些路由都受到 `ProtectedRoute` 保护。

请注意：在结算页提交订单时，务必按照 @AGENTS.md 的要求，后端返回错误（如库存不足）时要在前端给出明确的提示。
```

```
这一步完成后，你的迷你商城就具备了“完整生命周期”。请进行最后的终极测试：

地址准备：

登录后，先去个人中心添加至少一个收货地址。

结算流程测试：

在购物车点击“去结算”。

在结算页选择你刚才添加的地址。

点击“提交订单”。

检查 1：页面是否成功跳转到了“我的订单”列表？

检查 2：导航栏的购物车数字是否变回了 0？

订单数据验证：

在“我的订单”页面，是否看到了刚才生成的订单？单号和金额是否正确？

检查 3：点击进入商品详情，查看该商品的库存，是否真的减少了？

取消订单逻辑：

在订单列表对“待支付”的订单点击“取消”。

检查 4：状态是否变为“已取消”？再去商品详情看一眼，库存是否恢复了？
```



**接下来的建议：** 如果你还有兴致，可以尝试自己给 Cursor 下指令增加一些“彩蛋”功能，比如：

1. **搜索功能**：在导航栏实现商品关键词搜索。
2. **图片上传**：实现一个简单的后台页面，支持上传图片并发布新商品（把图片存到 `public` 或使用 OSS）。
3. **美化 UI**：利用 Tailwind CSS 给页面加上更多的动画效果和精致的排版。



# 到这里 下面都是博客的

## 4扩展功能（还没写）

### 1扩展内容上传头像

这个再用户数据库有个avatar可以存头像 我想学习一下头像如何存储

==在绝大多数现代 Web 开发中，数据库里根本不存真正的图片，存的只是图片的“家庭住址”（也就是 URL 或路径）。==

```
方式一：存“地址”（咱们正在用的方式，业界绝对主流）
这是 99% 的公司和项目使用的方法。包括刚才指导你让 Cursor 写的逻辑，也是这种方式。

它的运作原理：当你在个人中心上传 touxiang.jpg 时，后端会把这张完整的图片文件，像普通文件一样保存在服务器的硬盘里（比如咱们的 backend/uploads/ 文件夹），或者是存到阿里云 OSS、腾讯云 COS 等云存储上。

数据库里长什么样：在你的 users 表的 avatar 字段里，它就是一个普通的字符串（VARCHAR）。

如果你存的是绝对路径，它看起来像这样：http://localhost:3000/uploads/touxiang.jpg

如果你存的是相对路径，它看起来像这样：/uploads/touxiang.jpg

为什么大家都这么做：因为数据库是非常昂贵且精密的高速查询机器。存一串字符串只占几十个字节，查询极快；图片文件交给专门的文件系统去管，互不干扰。前端拿到这串字符串后，直接塞进 <img src="..." /> 里，浏览器就会自动去那个地址把图片下载下来展示。

方式二：存“本体”（非常不推荐，容易把数据库搞崩）
那数据库能不能直接存图片本身呢？技术上完全可以，但非常“坑”。通常有以下两种玩法：

1. 存 Base64 字符串（LONGTEXT 类型）

运作原理：通过前端或后端代码，把图片“翻译”成一串极其极其极其长的文本代码。

数据库里长什么样：在数据库里，你会看到一堆密密麻麻、没有尽头的乱码。它看起来像这样：
data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/4gIcSUNDX1BST0ZJTEUAAQEAAAIMbGNtc... （这里省略一万字）

致命缺点：这串字符非常庞大，会导致你的数据库体积迅速膨胀，查询速度变得像蜗牛一样慢。

2. 存二进制数据（BLOB 类型）

运作原理：把图片文件直接以底层二进制（0和1组成的字节流）的方式硬塞进数据库的格子里。

数据库里长什么样：在你用可视化工具（比如 Navicat）看数据库时，你连乱码都看不到，它通常只会显示为一个标记：[BLOB - 50KB] 或者 [Binary Data]。

致命缺点：极大地拖慢数据库的备份速度，而且每次读取图片都需要消耗大量内存和 CPU 去把二进制解析回图片，完全得不偿失。
```

```
我用你现在这套代码按请求流给你讲清楚：

用户在 Profile 选择图片
前端 uploadImageAPI(file) 用 FormData 把文件发到 POST /api/upload
后端 multer 把文件落盘到：
backend/uploads/<唯一文件名>.jpg
上传控制器返回一个可访问 URL：
http://localhost:3000/uploads/<文件名>.jpg
前端把这个 URL 放到表单 avatar 字段里（只是字符串）
用户点“保存修改”时，请求 PUT /api/users/profile，把 username + avatar(url) 发给后端
后端把 avatar URL 写进 users.avatar 数据库字段
以后任何地方（Header、Profile、文章作者信息等）都读这个 URL，浏览器直接访问 /uploads/... 显示头像
关键结论（非常重要）
你这套方案里：

图片二进制文件存本地磁盘（backend/uploads）
数据库只存图片地址字符串（URL），不存图片二进制
这是最常见、最实用的做法。
后续上生产时，这个思路通常会迁移成：

文件存对象存储（OSS/S3/COS）
DB 依然只存 URL
如果你愿意，我下一步可以帮你做一个“生产级增强”小改造（很短）：

头像上传时自动删除旧头像文件（避免垃圾文件堆积）
文件名改为按用户 id 分目录
上传接口增加图片尺寸/格式白名单校验（如仅 jpg/png/webp）
```



2文章详情页有点丑  

然后 文章详情页作者编辑页面不行（第五步写了 发布文章markdawn编辑 把这个编辑页面顺带也改了可以）

3右侧这些都是死的固定的 如何写活？？

![image-20260404220217428](./项目笔记.assets/image-20260404220217428.png)

可以和发布文章这个三个选项联合一下  然后话题可以加个分类搜索文章类别

![image-20260404223355735](./项目笔记.assets/image-20260404223355735.png)

4登录用的用户名和密码   那么注册要么让用户名不能一致  要么就是用账户邮箱登录看看怎么解决

5接下来，你是想继续**扩展功能**（比如：添加评论系统、图片真上传、搜索功能增强），还是想了解如何将这个项目**部署上线**到云端？

## 5知识学习

==这是第三步编写遇到的问题==

`JWT_SECRET` 是用于**签名和验证 JWT（JSON Web Token）** 的密钥。

简单理解：当用户登录成功后，你的应用会生成一个 JWT 令牌（就像一张加密的身份证），这个令牌需要用你的密钥进行签名。后续用户每次请求时带上令牌，服务器用同一个密钥验证令牌是否被篡改、是否有效。

JWT_SECRET=f7e3b9a1c8d5e4b2a0c3d6e9f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0

上传也要注意
