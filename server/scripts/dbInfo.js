/**
 * Run: cd server && npm run db:info
 * Prints which database and collections the app is using (Atlas vs local fallback).
 */
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const mongoConnectOptions = require('../mongoConnectOptions');

dotenv.config({ path: path.join(__dirname, '../.env') });

const raw = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim().replace(/^["']|["']$/g, '');
const uri = raw || 'mongodb://localhost:27017/creditcardhunt1';

function mainHost(u) {
  const m = u.match(/@([^/?,]+)/);
  return m ? m[1] : '(could not parse host)';
}

(async () => {
  try {
    console.log('MONGODB_URI loaded:', raw ? 'yes (server/.env)' : 'no — using localhost fallback');
    console.log('Primary host:', mainHost(uri));
    await mongoose.connect(uri, mongoConnectOptions);
    const db = mongoose.connection.db;
    const name = db.databaseName;
    const cols = (await db.listCollections().toArray()).map((c) => c.name).sort();
    const listingCount = await db.collection('CreditCardListing').countDocuments().catch(() => -1);
    console.log('');
    console.log('=== Result ===');
    console.log('Database name:', name);
    console.log('Collections:', cols.join(', ') || '(none)');
    console.log('CreditCardListing collection count:', listingCount);
    console.log('');
    console.log('Compass: database "' + name + '" → collection "CreditCardListing"');
    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error('Connection failed:', e.message);
    process.exit(1);
  }
})();
