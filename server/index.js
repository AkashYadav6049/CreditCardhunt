const express = require('express');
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
const mongoConnectOptions = require('./mongoConnectOptions');

dotenv.config({ path: path.join(__dirname, '.env') });
const app = express();
const PORT = process.env.PORT || 5000;
const rawMongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '')
  .trim()
  .replace(/^["']|["']$/g, '');
if (!rawMongoUri) {
  console.warn(
    '⚠️  MONGODB_URI is empty — set it in server/.env. Using local MongoDB fallback (not Atlas).'
  );
}
const MONGODB_URI = rawMongoUri || 'mongodb://localhost:27017/creditcardhunt1';
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

async function ensureBootstrapSuperAdmin() {
  const existingSuperAdmin = await AdminUser.findOne({ role: 'super-admin', active: true });

  if (existingSuperAdmin) {
    return;
  }

  const bootstrapEmail = process.env.SUPER_ADMIN_EMAIL;
  const bootstrapPassword = process.env.SUPER_ADMIN_PASSWORD;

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
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json());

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

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CreditCardHunt API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const isStandalone = require.main === module;

const initPromise = mongoose
  .connect(MONGODB_URI, mongoConnectOptions)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    const dbn = mongoose.connection.db.databaseName;
    console.log(`📦 Database: "${dbn}" | collection: "CreditCardListing" (open this in Compass)`);

    await ensureBootstrapSuperAdmin();

    if (isStandalone) {
      const distPath = path.resolve(__dirname, '../dist');
      if (process.env.NODE_ENV === 'production' && fs.existsSync(distPath)) {
        app.use(express.static(distPath));

        app.get(/^\/(?!api).*/, (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }

      app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
      });
    }
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    if (isStandalone) {
      process.exit(1);
    }
    throw err;
  });

module.exports = { app, initPromise };
