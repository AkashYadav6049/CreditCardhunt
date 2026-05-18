const express = require('express');
/** Route async rejections → Express error middleware (Express 4 does not do this by default). */
require('express-async-errors');
const cors = require('cors');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { loadEnvFiles } = require('./loadEnv');
const { resolveMongoUri, describeMongoConfig } = require('./lib/resolveMongoUri');
const bcrypt = require('bcrypt');
const cardRoutes = require('./routes/cards');
const categoryRoutes = require('./routes/categories');
const bankRoutes = require('./routes/banks');
const authRoutes = require('./routes/auth');
const adminUsersRoutes = require('./routes/adminUsers');
const formDesignSubmissionsRoutes = require('./routes/formDesignSubmissions');
const blogSubmissionsRoutes = require('./routes/blogSubmissions');
const whatsappSubscribersRoutes = require('./routes/whatsappSubscribers');
const databaseRoutes = require('./routes/database');
const campaignPopupRoutes = require('./routes/campaignPopup');
const AdminUser = require('./models/AdminUser');
const { syncSuperAdminFromEnv } = require('./lib/syncSuperAdminFromEnv');
const mongoConnectOptions = require('./mongoConnectOptions');

loadEnvFiles();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

let MONGODB_URI = resolveMongoUri();
if (!MONGODB_URI) {
  if (isProduction) {
    const cfg = describeMongoConfig();
    console.error(
      '❌ MONGODB_URI is not set. Hostinger: hPanel → Environment Variables → import hostinger.env (no # comment lines), or set MONGODB_URI / MONGODB_USER+PASSWORD+HOST. Then Redeploy.',
    );
    console.error('   Atlas: Network Access → Allow 0.0.0.0/0');
    console.error('   Config probe:', JSON.stringify(cfg));
    MONGODB_URI = '';
  } else {
    console.warn('⚠️  MONGODB_URI empty — using local MongoDB fallback mongodb://localhost:27017/creditcardhunt1');
    MONGODB_URI = 'mongodb://localhost:27017/creditcardhunt1';
  }
} else if (isProduction) {
  const cfg = describeMongoConfig();
  console.log(`📡 MongoDB URI ready via ${cfg.source}`);
}
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

/** When ALLOWED_ORIGINS is set, still allow these in non-production so Vite dev is not blocked. */
const LOCAL_DEV_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);

function corsOriginResolver(origin, callback) {
  if (allowedOrigins.length === 0) {
    return callback(null, true);
  }
  if (!origin) {
    return callback(null, true);
  }
  if (allowedOrigins.includes(origin)) {
    return callback(null, true);
  }
  if (!isProduction && LOCAL_DEV_ORIGINS.has(origin)) {
    return callback(null, true);
  }
  console.warn(`CORS: blocked origin ${origin}`);
  return callback(null, false);
}

async function ensureBootstrapSuperAdmin() {
  const existingSuperAdmin = await AdminUser.findOne({ role: 'super-admin', active: true });

  if (existingSuperAdmin) {
    return;
  }

  const bootstrapEmail = process.env.SUPER_ADMIN_EMAIL;
  const bootstrapPassword = (process.env.SUPER_ADMIN_PASSWORD || '').trim();

  if (!bootstrapEmail || !bootstrapPassword) {
    console.warn('⚠️  No super admin found and SUPER_ADMIN_EMAIL/SUPER_ADMIN_PASSWORD were not provided.');
    return;
  }

  const passwordHash = await bcrypt.hash(bootstrapPassword, 10);

  await AdminUser.create({
    name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
    email: bootstrapEmail.toLowerCase().trim(),
    passwordHash,
    role: 'super-admin',
    active: true,
  });

  console.log('✅ Bootstrap super admin created');
}

/** www often points at a separate/broken Hostinger binding — send traffic to apex. */
const CANONICAL_HOST = (process.env.CANONICAL_HOST || 'creditcardhunt.in').replace(/^www\./, '');
app.use((req, res, next) => {
  if (!isProduction) return next();
  const host = (req.hostname || '').toLowerCase();
  if (host === `www.${CANONICAL_HOST}`) {
    return res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
  }
  return next();
});

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? corsOriginResolver : true,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  const cfg = describeMongoConfig();
  res.status(ready ? 200 : 503).json({
    status: ready ? 'OK' : 'DEGRADED',
    mongo: ready ? 'connected' : 'disconnected',
    mongoConfigured: cfg.configured,
    mongoConfigSource: cfg.source,
    message: ready
      ? 'CreditCardHunt API is running'
      : cfg.configured
        ? 'MongoDB URI is set but connection failed — check Atlas Network Access (0.0.0.0/0) and credentials.'
        : 'MONGODB_URI not set — add it in Hostinger hPanel Environment Variables and redeploy.',
  });
});

/** Block API routes until MongoDB is ready (always return JSON, never an empty body). */
app.use((req, res, next) => {
  const isApi = req.path.startsWith('/api/');
  const isHealth = req.path === '/api/health';
  if (!isApi || isHealth) {
    return next();
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      error:
        'Database not connected yet or connection failed. Check MONGODB_URI in server/.env, then restart the server.',
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/banks', bankRoutes);
app.use('/api/form-design-submissions', formDesignSubmissionsRoutes);
app.use('/api/blog-submissions', blogSubmissionsRoutes);
app.use('/api/whatsapp-subscribers', whatsappSubscribersRoutes);
app.use('/api/database', databaseRoutes);
app.use('/api/campaign-popup', campaignPopupRoutes);

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, error: 'API route not found' });
  }
  next();
});

const distPath = path.resolve(__dirname, '../dist');

/** Serve Vite build from dist/ (Hostinger + production). Always register when dist exists. */
function attachDistFrontend() {
  if (!fs.existsSync(distPath)) {
    console.warn('⚠️  dist/ not found — run `npm run build` before starting the server.');
    return;
  }
  const oneSignalWorkerPaths = [
    path.join(distPath, 'OneSignalSDK-v16-ServiceWorker', 'OneSignalSDKWorker.js'),
    path.join(distPath, 'OneSignalSDKWorker.js'),
  ];
  for (const workerPath of oneSignalWorkerPaths) {
    if (!fs.existsSync(workerPath)) continue;
    const route =
      workerPath.includes('OneSignalSDK-v16-ServiceWorker')
        ? '/OneSignalSDK-v16-ServiceWorker/OneSignalSDKWorker.js'
        : '/OneSignalSDKWorker.js';
    app.get(route, (_req, res) => {
      res.type('application/javascript; charset=utf-8');
      res.sendFile(workerPath);
    });
  }

  app.use(express.static(distPath));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  console.log(`📂 Serving frontend from ${distPath}`);
}

if (isProduction || fs.existsSync(distPath)) {
  attachDistFrontend();
}

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error(err.stack || err);
  const payload = {
    success: false,
    error: err.message || 'Something went wrong!',
  };
  try {
    res.status(500).json(payload);
  } catch (sendErr) {
    res.status(500).type('json').send(JSON.stringify(payload));
  }
});

function startServer() {
  app.listen(PORT, () => {
    console.log(`🚀 Server listening on port ${PORT} (MongoDB connecting…)`);
  });
}

const isStandalone = require.main === module;

if (isStandalone) {
  startServer();
}

let mongoReconnectTimer = null;

async function connectMongoWithRetry(maxAttempts) {
  const attempts = maxAttempts ?? (isProduction ? 10 : 3);
  const uri = resolveMongoUri() || MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect().catch(() => {});
  }
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await mongoose.connect(uri, mongoConnectOptions);
      MONGODB_URI = uri;
      return;
    } catch (err) {
      lastError = err;
      console.error(`❌ MongoDB connect attempt ${attempt}/${attempts}:`, err.message || err);
      if (attempt < attempts) {
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
  throw lastError;
}

function scheduleMongoReconnect() {
  if (!isProduction || !MONGODB_URI || mongoReconnectTimer) return;
  mongoReconnectTimer = setTimeout(async () => {
    mongoReconnectTimer = null;
    try {
      await connectMongoWithRetry(5);
      console.log('✅ MongoDB reconnected');
    } catch (err) {
      console.error('❌ MongoDB reconnect failed:', err.message || err);
      scheduleMongoReconnect();
    }
  }, 5000);
}

const initPromise = connectMongoWithRetry()
  .then(async () => {
    try {
      console.log('✅ Connected to MongoDB');
      const dbn = mongoose.connection.db.databaseName;
      console.log(`📦 Database: "${dbn}" | collection: "CreditCardListing" (open this in Compass)`);

      await ensureBootstrapSuperAdmin();

      if (String(process.env.SYNC_SUPER_ADMIN_ON_START || '').toLowerCase() === 'true') {
        console.log('📝 SYNC_SUPER_ADMIN_ON_START=true → syncing SUPER_ADMIN_* to collection adminusers');
        await syncSuperAdminFromEnv();
      }
    } catch (err) {
      console.error('❌ Post-connect init failed:', err && err.message ? err.message : err);
    }
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message || err);
    console.error(
      '   Hostinger: hPanel → Environment Variables → set MONGODB_URI (Atlas connection string).',
    );
    console.error('   Atlas: Network Access → allow 0.0.0.0/0 (or Hostinger IP). Then Redeploy.',
    );
  });

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected — API routes will return 503 until reconnected.');
  scheduleMongoReconnect();
});

module.exports = { app, initPromise, startServer, connectMongoWithRetry };
