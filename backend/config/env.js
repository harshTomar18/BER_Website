import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder first, fallback to root .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
    throw new Error('[Security] JWT_SECRET must be set to a strong value (24+ chars) in production.');
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('[Security] MONGODB_URI must be set in production.');
  }
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5050', 10),
  mongoUri: process.env.MONGODB_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProduction ? '' : 'dev_only_local_jwt_secret_change_in_production_2026'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  adminDefaultEmail: process.env.ADMIN_DEFAULT_EMAIL || 'admin@thebermedia.com',
  adminDefaultPassword:
    process.env.ADMIN_DEFAULT_PASSWORD ||
    (isProduction ? '' : 'BerAdmin@2026'),
  crm: {
    baseUrl: (process.env.CRM_BASE_URL || '').trim().replace(/\/+$/, ''),
    apiKey: (process.env.CRM_API_KEY || '').trim(),
  },
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : parseInt(process.env.SMTP_PORT || '465', 10) === 465,
    user: process.env.SMTP_USER || 'sales@thebermedia.com',
    pass: process.env.SMTP_PASS || '',
    fromName: process.env.SMTP_FROM_NAME || 'The BER Media',
    fromEmail: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'sales@thebermedia.com',
    notifyEmails: (process.env.NOTIFY_EMAILS || 'sales@thebermedia.com,pawanbermedia@gmail.com,jordanmedk@gmail.com')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean),
  },
};

if (!config.mongoUri) {
  console.warn('⚠️ [MongoDB Warning]: MONGODB_URI is not set in environment variables.');
}
