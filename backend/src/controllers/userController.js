const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ code: 1, message: 'username、email、password 不能为空' });
  }

  const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (existingUsers.length > 0) {
    return res.status(400).json({ code: 1, message: '邮箱已被注册' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await pool.execute(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, hashedPassword]
  );

  return res.json({
    code: 0,
    message: 'success',
    data: {
      id: result.insertId,
      username,
      email,
    },
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ code: 1, message: 'email、password 不能为空' });
  }

  const [users] = await pool.execute(
    'SELECT id, username, email, password FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (users.length === 0) {
    return res.status(400).json({ code: 1, message: '邮箱或密码错误' });
  }

  const user = users[0];
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({ code: 1, message: '邮箱或密码错误' });
  }

  // JWT 签发：登录成功后把 user id 写入 token，供后续接口鉴权使用
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

  return res.json({
    code: 0,
    message: 'success',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    },
  });
}

module.exports = {
  register,
  login,
};
