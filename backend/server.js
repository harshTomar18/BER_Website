import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { requestLogger } from './middlewares/logger.middleware.js';
import { notFoundHandler, globalErrorHandler } from './middlewares/error.middleware.js';
import apiRouter from './routes/index.js';
import { generateSitemapXml, seedDefaultSitemap } from './controllers/sitemap.controller.js';
import { seedDefaultAdmin } from './controllers/auth.controller.js';
import { seedDefaultHero } from './controllers/hero.controller.js';
import { seedDefaultAbout } from './controllers/about.controller.js';
import { seedDefaultServices, seedDefaultSubServices } from './controllers/service.controller.js';
import { seedDefaultShowcase } from './controllers/showcase.controller.js';
import { seedDefaultFaqs } from './controllers/faq.controller.js';
import { seedDefaultSeo } from './controllers/seo.controller.js';
import { seedDefaultPortfolio } from './controllers/portfolio.controller.js';
import { seedDefaultScripts } from './controllers/script.controller.js';
import { startCrmRetryWorker, stopCrmRetryWorker } from './services/crmSync.service.js';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');

const app = express();

// Trust first reverse proxy (Nginx / Hostinger) so req.ip reflects the real client IP
app.set('trust proxy', 1);

// Track seeding state to run seeds only once per process lifecycle
let isSeeding = false;
let isSeeded = false;

export const runInitialSeeds = async () => {
  if (isSeeded || isSeeding) return;
  isSeeding = true;
  try {
    await seedDefaultAdmin();
    await seedDefaultHero();
    await seedDefaultAbout();
    await seedDefaultServices();
    await seedDefaultSubServices();
    await seedDefaultShowcase();
    await seedDefaultFaqs();
    await seedDefaultSeo();
    await seedDefaultPortfolio();
    await seedDefaultSitemap();
    await seedDefaultScripts();
    isSeeded = true;
    console.log('🌱 [Seeder] Default content and admin initialized.');
  } catch (err) {
    console.warn('Initial seeding notice:', err.message);
  } finally {
    isSeeding = false;
  }
};

// 1. Connection middleware: Ensure MongoDB is connected before handling incoming requests
app.use(async (req, res, next) => {
  if (config.mongoUri && mongoose.connection.readyState !== 1) {
    try {
      const conn = await connectDB();
      if (conn && !isSeeded) {
        // Run seed asynchronously in background without delaying HTTP response
        runInitialSeeds().catch((e) => console.warn('Background seed warning:', e?.message));
      }
    } catch (err) {
      console.warn('DB connect middleware notice:', err?.message || err);
    }
  }
  next();
});

// 2. Global Security & Utility Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = new Set(
  [
    config.clientUrl,
    'https://thebermedia.com',
    'https://www.thebermedia.com',
  ].filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, server-to-server, same-origin)
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      if (
        config.env !== 'production' &&
        (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);
app.use(
  '/uploads',
  express.static(uploadsDir, {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// 3. Dynamic Sitemap Route at root
app.get('/sitemap.xml', generateSitemapXml);

// 4. Mount API Routes
app.use('/api/v1', apiRouter);
app.use('/api', apiRouter);
app.use('/v1', apiRouter);

// Root greeting
app.get('/', (req, res) => {
  res.json({
    name: 'BER Services API Gateway',
    version: '1.0.0',
    documentation: '/api/v1/health',
    sitemap: '/sitemap.xml',
  });
});

// 5. Fallback 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(globalErrorHandler);

// 6. Server Listener
if (config.mongoUri) {
  connectDB()
    .then(() => {
      runInitialSeeds();
      startCrmRetryWorker(60 * 1000);
    })
    .catch((err) => console.warn('Initial DB connect/seed warning:', err.message));
}

const server = app.listen(config.port, () => {
  console.log(`🚀 [Server Ready] Running on http://localhost:${config.port} (${config.env})`);
});

// 7. Graceful Shutdown Handlers
const handleShutdown = async (signal) => {
  console.log(`\n🛑 [${signal}] Signal received. Closing server gracefully...`);
  stopCrmRetryWorker();
  server.close(async () => {
    console.log('🔒 HTTP server closed.');
    try {
      await mongoose.connection.close(false);
      console.log('💾 MongoDB connection terminated cleanly.');
      process.exit(0);
    } catch (err) {
      console.error('Error closing MongoDB connection:', err);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

export default app;
