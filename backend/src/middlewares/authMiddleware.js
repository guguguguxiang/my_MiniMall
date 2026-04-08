const jwt = require('jsonwebtoken');

// JWT 鉴权中间件：验证 Authorization: Bearer <token> 并解析用户信息
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 1, message: '未授权，请先登录' });
  }

  const token = authHeader.slice(7);

  try {
    // JWT 验证：校验 token 合法性并把用户信息挂载到 req.user
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 1, message: 'Token 无效或已过期' });
  }
}

module.exports = authMiddleware;
