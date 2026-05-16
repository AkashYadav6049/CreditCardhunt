const express = require('express');
/** Route async rejections → Express error middleware (Express 4 does not do this by default). */
require('express-async-errors');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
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

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(process.cwd(), 'server', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

const rawMongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '')
  .trim()
  .replace(/^["']|["']$/g, '');

let MONGODB_URI = rawMongoUri;
if (!MONGODB_URI) {
  if (isProduction) {
    console.error(
      '❌ MONGODB_URI is not set. Add it in Hostinger hPanel → Environment Variables (or server/.env locally), then redeploy.',
    );
    MONGODB_URI = '';
  } else {
    console.warn('⚠️  MONGODB_URI empty — using local MongoDB fallback mongodb://localhost:27017/creditcardhunt1');
    MONGODB_URI = 'mongodb://localhost:27017/creditcardhunt1';
  }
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

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? corsOriginResolver : true,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    status: ready ? 'OK' : 'DEGRADED',
    mongo: ready ? 'connected' : 'disconnected',
    message: ready
      ? 'CreditCardHunt API is running'
      : 'MongoDB not connected — check MONGODB_URI in server/.env (network, Atlas IP allow list, credentials).',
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

async function connectMongoWithRetry(maxAttempts = 3) {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await mongoose.connect(MONGODB_URI, mongoConnectOptions);
      return;
    } catch (err) {
      lastError = err;
      console.error(`❌ MongoDB connect attempt ${attempt}/${maxAttempts}:`, err.message || err);
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
  throw lastError;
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
    if (isStandalone && isProduction) {
      process.exit(1);
    }
  });

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected — API routes will return 503 until reconnected.');
});

module.exports = { app, initPromise, startServer };
