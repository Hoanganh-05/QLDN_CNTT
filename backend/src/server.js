require('dotenv').config();
const { createApp } = require('./app');
const { getDb } = require('./db');

getDb();
const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  console.log(`Laptop shop đang chạy tại http://localhost:${port}`);
});
