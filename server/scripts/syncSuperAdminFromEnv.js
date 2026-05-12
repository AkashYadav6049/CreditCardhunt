/**
 * Sync MongoDB super admin with server/.env:
 *   SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD (required)
 *   SUPER_ADMIN_NAME (optional)
 *
 * - If a user already exists with that email: updates password hash and ensures role super-admin.
 * - Else if an active super-admin exists: moves that account to this email and sets password (e.g. you changed email in .env).
 * - Else: creates a new super admin.
 *
 * Usage: cd server && npm run sync-admin
 */
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const mongoConnectOptions = require('../mongoConnectOptions');
const { syncSuperAdminFromEnv } = require('../lib/syncSuperAdminFromEnv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const rawMongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '')
  .trim()
  .replace(/^["']|["']$/g, '');
const MONGODB_URI = rawMongoUri || 'mongodb://localhost:27017/creditcardhunt1';

async function main() {
  if (!process.env.SUPER_ADMIN_EMAIL || !process.env.SUPER_ADMIN_PASSWORD) {
    console.error('❌ Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in server/.env');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI, mongoConnectOptions);
  const dbn = mongoose.connection.db.databaseName;
  console.log(`✅ Connected to MongoDB (database: "${dbn}") → collection adminusers`);

  await syncSuperAdminFromEnv();
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
