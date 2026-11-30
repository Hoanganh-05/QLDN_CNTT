const path = require('path');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);

  // Phục vụ giao diện tĩnh trong thư mục frontend/
  app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

  app.use('/api', (req, res) => res.status(404).json({ message: 'API không tồn tại' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Body phải là JSON hợp lệ' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  });

  return app;
}

module.exports = { createApp };
