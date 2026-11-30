process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'test-secret';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { closeDb } = require('../src/db');

const app = createApp();
const valid = {
  fullName: 'Nguyễn Văn A',
  email: 'vana@gmail.com',
  phone: '0912345678',
  password: 'matkhau123',
  confirmPassword: 'matkhau123',
};

after(closeDb);

test('SCRUM-67: đăng ký thành công trả về token và không lộ mật khẩu', async () => {
  const res = await request(app).post('/api/auth/register').send(valid);
  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  assert.equal(res.body.user.email, 'vana@gmail.com');
  assert.equal(res.body.user.role, 'customer');
  assert.equal(res.body.user.password_hash, undefined);
});

test('SCRUM-67: không cho đăng ký trùng email (không phân biệt hoa thường)', async () => {
  const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'VanA@Gmail.com' });
  assert.equal(res.status, 409);
});

test('SCRUM-67: báo lỗi khi dữ liệu không hợp lệ', async () => {
  const res = await request(app).post('/api/auth/register').send({
    fullName: 'A', email: 'sai-email', phone: '123', password: 'abc', confirmPassword: 'xyz',
  });
  assert.equal(res.status, 400);
  for (const f of ['fullName', 'email', 'phone', 'password', 'confirmPassword']) {
    assert.ok(res.body.errors[f], `thiếu lỗi cho ${f}`);
  }
});

test('SCRUM-67: token nhận khi đăng ký dùng được cho /me', async () => {
  const reg = await request(app).post('/api/auth/register').send({ ...valid, email: 'vanb@gmail.com' });
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${reg.body.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, 'vanb@gmail.com');
});

test('/me từ chối khi thiếu hoặc sai token', async () => {
  assert.equal((await request(app).get('/api/auth/me')).status, 401);
  assert.equal((await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc')).status, 401);
});
