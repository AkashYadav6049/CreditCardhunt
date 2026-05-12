/**
 * Run: cd server && node scripts/verifyImport.js
 * Quick read-only verification of CreditCardListing after the Excel import.
 */
const path = require('node:path');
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
    const col = db.collection('CreditCardListing');

    const total = await col.countDocuments();
    const banks = await col.distinct('bank');
    const sample = await col
      .find(
        {},
        { projection: { name: 1, bank: 1, annualFee: 1, rating: 1, tier: 1, slug: 1 } }
      )
      .sort({ updatedAt: -1 })
      .limit(5)
      .toArray();

    console.log('Database:', db.databaseName);
    console.log('Collection: CreditCardListing');
    console.log('Total documents:', total);
    console.log('Distinct banks:', banks.length);
    console.log('Banks:', banks.slice(0, 12).join(', '), banks.length > 12 ? '...' : '');
    console.log('');
    console.log('Most recently updated 5 cards:');
    for (const doc of sample) {
      console.log(`  • ${doc.bank} — ${doc.name}  | fee: ${doc.annualFee} | tier: ${doc.tier} | rating: ${doc.rating}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error('Verification failed:', e.message);
    process.exit(1);
  }
})();
