// Dùng chung cho các trang: gọi API, lưu token, hiển thị lỗi form
const TOKEN_KEY = 'laptop_shop_token';
const USER_KEY = 'laptop_shop_user';

const Auth = {
  save(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  token: () => localStorage.getItem(TOKEN_KEY),
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = Auth.token();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Có lỗi xảy ra'), { errors: data.errors || {} });
  return data;
}

function showFormErrors(form, alertEl, err) {
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  form.querySelectorAll('input').forEach((el) => el.classList.remove('invalid'));
  for (const [field, msg] of Object.entries(err.errors || {})) {
    const input = form.elements[field];
    if (input) input.classList.add('invalid');
    const box = form.querySelector(`[data-error-for="${field}"]`);
    if (box) box.textContent = msg;
  }
  alertEl.className = 'alert error';
  alertEl.textContent = err.message;
}

function bindForm(form, handler) {
  const alertEl = form.querySelector('.alert');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      await handler(Object.fromEntries(new FormData(form)), alertEl);
    } catch (err) {
      showFormErrors(form, alertEl, err);
    } finally {
      btn.disabled = false;
    }
  });
}
