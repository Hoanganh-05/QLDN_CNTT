const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^0\d{9}$/;

function clean(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function validateRegister(body = {}) {
  const errors = {};
  const fullName = clean(body.fullName);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (fullName.length < 2 || fullName.length > 100) errors.fullName = 'Họ tên phải từ 2 đến 100 ký tự';
  if (!EMAIL_RE.test(email)) errors.email = 'Email không hợp lệ';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Số điện thoại phải gồm 10 số, bắt đầu bằng 0';
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Mật khẩu tối thiểu 8 ký tự, gồm cả chữ và số';
  }
  if (password !== confirmPassword) errors.confirmPassword = 'Mật khẩu nhập lại không khớp';

  return { errors, data: { fullName, email, phone: phone || null, password } };
}

function validateLogin(body = {}) {
  const errors = {};
  const email = clean(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_RE.test(email)) errors.email = 'Email không hợp lệ';
  if (!password) errors.password = 'Vui lòng nhập mật khẩu';

  return { errors, data: { email, password } };
}

module.exports = { validateRegister, validateLogin };
