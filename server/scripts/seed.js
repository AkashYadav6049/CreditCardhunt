const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Card = require('../models/Card');
const AdminUser = require('../models/AdminUser');
const bcrypt = require('bcrypt');
const mongoConnectOptions = require('../mongoConnectOptions');

dotenv.config({ path: path.join(__dirname, '../.env') });

const rawMongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '')
  .trim()
  .replace(/^["']|["']$/g, '');
const MONGODB_URI = rawMongoUri || 'mongodb://localhost:27017/creditcardhunt1';

function extractCreditCardsArrayLiteral(tsSource) {
  const marker = 'export const creditCards: CreditCard[] = ';
  const startIdx = tsSource.indexOf(marker);
  if (startIdx === -1) {
    throw new Error('Could not find creditCards export in creditCards.ts');
  }
  const assignIdx = tsSource.indexOf('=', startIdx);
  if (assignIdx === -1) {
    throw new Error('Could not find `=` after creditCards export');
  }
  const openBracket = tsSource.indexOf('[', assignIdx);
  if (openBracket === -1) {
    throw new Error('Could not find opening `[` for creditCards array');
  }

  let depth = 0;
  let inStr = null;
  let escaped = false;

  for (let i = openBracket; i < tsSource.length; i++) {
    const c = tsSource[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inStr) {
      if (c === '\\') escaped = true;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      inStr = c;
      continue;
    }
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) {
        return tsSource.slice(openBracket, i + 1);
      }
    }
  }

  throw new Error('Unclosed array while parsing creditCards.ts');
}

function loadCardsFromCreditCardsTs() {
  const tsPath = path.join(__dirname, '../../src/data/creditCards.ts');
  const tsSource = fs.readFileSync(tsPath, 'utf8');
  const literal = extractCreditCardsArrayLiteral(tsSource);
  return new Function(`return ${literal}`)();
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI, mongoConnectOptions);
    const dbn = mongoose.connection.db.databaseName;
    console.log('✅ Connected to MongoDB');
    console.log(`📦 Database: "${dbn}" | collection "CreditCardListing" (from creditCards.ts)`);

    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;

    if (superAdminEmail && superAdminPassword) {
      const existingAdmin = await AdminUser.findOne({ email: superAdminEmail.toLowerCase().trim() });

      if (!existingAdmin) {
        const passwordHash = await bcrypt.hash(superAdminPassword, 10);
        await AdminUser.create({
          name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
          email: superAdminEmail.toLowerCase().trim(),
          passwordHash,
          role: 'super-admin',
          active: true,
        });
        console.log('👤 Created bootstrap super admin');
      }
    }

    const cards = loadCardsFromCreditCardsTs();
    const expected = 16;
    if (!Array.isArray(cards) || cards.length !== expected) {
      console.warn(`⚠️  Expected ${expected} cards from creditCards.ts, got ${cards?.length ?? 0}`);
    }

    let n = 0;
    for (const card of cards) {
      const { id: _staticId, ...doc } = card;
      await Card.findOneAndUpdate(
        { slug: doc.slug },
        { $set: { ...doc, active: true } },
        { upsert: true, new: true, runValidators: true }
      );
      n++;
    }

    const dbName = mongoose.connection.db.databaseName;
    const count = await Card.countDocuments({ active: true });
    console.log(`🎉 Upserted ${n} cards → database "${dbName}" (active cards in DB: ${count})`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
