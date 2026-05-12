/**
 * Run: cd server && npm run db:drop-old-card
 * Drops the legacy "card" collection from the configured MongoDB.
 * Safe to run multiple times — if "card" is missing the script just exits cleanly.
 */
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const mongoConnectOptions = require('../mongoConnectOptions');

dotenv.config({ path: path.join(__dirname, '../.env') });

const raw = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim().replace(/^["']|["']$/g, '');
const uri = raw || 'mongodb://localhost:27017/creditcardhunt1';

(async () => {
  try {
    await mongoose.connect(uri, mongoConnectOptions);
    const db = mongoose.connection.db;
    const name = db.databaseName;
    const collections = (await db.listCollections({ name: 'card' }).toArray()).map((c) => c.name);

    if (collections.length === 0) {
      console.log(`ℹ️  Database "${name}" has no "card" collection — nothing to drop.`);
      await mongoose.disconnect();
      process.exit(0);
    }

    const beforeCount = await db.collection('card').countDocuments().catch(() => -1);
    await db.collection('card').drop();
    console.log(`🗑️  Dropped "card" collection from database "${name}" (had ${beforeCount} docs).`);
    console.log('   New writes go to "CreditCardListing".');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to drop "card" collection:', error.message);
    process.exit(1);
  }
})();
