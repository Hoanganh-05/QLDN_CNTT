const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const { validateRegister, validateLogin } = require('../validators');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function publicUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
  };
}

// SCRUM-67: Đăng ký tài khoản
router.post('/register', (req, res) => {
  const { errors, data } = validateRegister(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors });
  }

  const db = getDb();
  const existed = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
  if (existed) {
    return res.status(409).json({ message: 'Email đã được sử dụng', errors: { email: 'Email đã được sử dụng' } });
  }

  const hash = bcrypt.hashSync(data.password, 10);
  const info = db
    .prepare('INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)')
    .run(data.fullName, data.email, data.phone, hash);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ message: 'Đăng ký thành công', token: signToken(user), user: publicUser(user) });
});

// SCRUM-68: Đăng nhập
router.post('/login', (req, res) => {
  const { errors, data } = validateLogin(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors });
  }

  const user = getDb().prepare('SELECT * FROM users WHERE email = ?').get(data.email);
  // Không tiết lộ email có tồn tại hay không
  if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
    return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
  }

  return res.json({ message: 'Đăng nhập thành công', token: signToken(user), user: publicUser(user) });
});

// Lấy thông tin người dùng đang đăng nhập
router.get('/me', requireAuth, (req, res) => {
  const user = getDb().prepare('SELECT * FROM users WHERE id = ?').get(req.auth.userId);
  if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
  return res.json({ user: publicUser(user) });
});

module.exports = router;
