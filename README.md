# QLDN_CNTT – Website bán laptop

Đồ án nhóm 4 sinh viên, quản lý trên Jira (space **QLDN_CNTT**, key `SCRUM`).

## Cấu trúc

```
backend/    Node.js + Express + SQLite (better-sqlite3), JWT
  src/
    app.js              Khởi tạo Express, phục vụ thư mục frontend/
    server.js           Điểm chạy chính
    db.js               Kết nối SQLite + tạo bảng users
    validators.js       Kiểm tra dữ liệu đăng ký / đăng nhập
    middleware/auth.js  Tạo/kiểm tra JWT, phân quyền theo role
    routes/auth.js      API đăng ký, đăng nhập, /me
  tests/                Test API (node:test + supertest)
frontend/   HTML/CSS/JS thuần: index.html, login.html, register.html
```

## Chạy thử

Yêu cầu Node.js 18 trở lên.

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env  – rồi đổi JWT_SECRET
npm run dev               # http://localhost:3000
npm test                  # chạy test
```

Mở http://localhost:3000/register.html để đăng ký, http://localhost:3000/login.html để đăng nhập.

## API xác thực

| Method | Endpoint | Body | Kết quả |
|---|---|---|---|
| POST | `/api/auth/register` | `fullName, email, phone?, password, confirmPassword` | 201 `{ token, user }` · 400 lỗi dữ liệu · 409 trùng email |
| POST | `/api/auth/login` | `email, password` | 200 `{ token, user }` · 401 sai email/mật khẩu |
| GET | `/api/auth/me` | Header `Authorization: Bearer <token>` | 200 `{ user }` · 401 |

Quy tắc: mật khẩu ≥ 8 ký tự gồm chữ và số; email không phân biệt hoa thường; số điện thoại 10 số bắt đầu bằng 0.
Tài khoản mới có role `customer`. Các API cần quyền admin dùng `requireAuth, requireRole('admin')` trong `middleware/auth.js`.

## Quy ước Git + Jira

- Mỗi task một nhánh: `feature/SCRUM-<số>-<mo-ta-ngan>`, tạo từ `main`.
- Ghi mã task trong commit và tiêu đề PR, ví dụ `SCRUM-67 Thêm API đăng ký`, để Jira tự hiện commit/branch/PR trong tab Development của task.
- Merge vào `main` qua Pull Request.
