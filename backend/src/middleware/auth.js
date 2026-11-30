const jwt = require('jsonwebtoken');

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Thiếu JWT_SECRET trong file .env');
  return secret;
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

// Bắt buộc đăng nhập: đọc header "Authorization: Bearer <token>"
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập' });
  }
  try {
    const payload = jwt.verify(token, jwtSecret());
    req.auth = { userId: payload.sub, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }
}

// Dùng sau requireAuth, ví dụ: router.post('/products', requireAuth, requireRole('admin'), ...)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
    }
    return next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
