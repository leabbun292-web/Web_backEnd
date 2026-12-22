const crypto = require('node:crypto');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const rawOrigins = process.env.CORS_ORIGIN ||
  'http://localhost:5500,http://127.0.0.1:5500,https://leabbun292-web.github.io';

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath: path.resolve(
    __dirname,
    '../../',
    process.env.DB_PATH || './src/database/relax_cinema.db'
  ),
  corsOrigins: rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || crypto.createHash('sha256').update('relax-cinema-dev-secret').digest('hex'),
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS) || 60 * 60 * 24 * 7, // 7 days
  adminEmail: process.env.ADMIN_EMAIL || 'admin@relaxcinema.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  adminName: process.env.ADMIN_NAME || 'Relax Cinema Admin',
};

module.exports = env;