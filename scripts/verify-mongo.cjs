/**
 * Test MongoDB using the same env resolution as production (hostinger.env / server/.env).
 * Run: npm run verify-mongo
 */
const mongoose = require('mongoose');
const path = require('path');
const { loadEnvFiles } = require('../server/loadEnv');
const { resolveMongoUri, describeMongoConfig } = require('../server/lib/resolveMongoUri');
const mongoConnectOptions = require('../server/mongoConnectOptions');

process.chdir(path.resolve(__dirname, '..'));
loadEnvFiles();

const uri = resolveMongoUri();
const cfg = describeMongoConfig();

if (!uri) {
  console.error('❌ No MongoDB URI. Create hostinger.env from hostinger.env.example or set server/.env MONGODB_URI.');
  process.exit(1);
}

console.log(`📡 Using ${cfg.source} (${cfg.length} chars)`);

mongoose
  .connect(uri, mongoConnectOptions)
  .then(async () => {
    const dbn = mongoose.connection.db.databaseName;
    console.log(`✅ Connected to database: ${dbn}`);
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Connection failed:', err.message || err);
    console.error('   Atlas → Network Access → Add IP Address → Allow access from anywhere (0.0.0.0/0)');
    process.exit(1);
  });
