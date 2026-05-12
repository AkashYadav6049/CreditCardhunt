/**
 * Run from repo root:  cd server && npm run import:excel
 * (or:  node server/scripts/importExcel.js)
 *
 * Reads data/CreditCardData.xlsx and upserts each row into the MongoDB
 * collection "CreditCardListing" (URI from server/.env, database creditcardhunt1).
 * Only fields defined on the CreditCard interface (src/data/creditCards.ts)
 * are written — anything else from the spreadsheet is ignored.
 */
const path = require('node:path');
const fs = require('node:fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const xlsx = require('xlsx');
const Card = require('../models/Card');
const mongoConnectOptions = require('../mongoConnectOptions');

dotenv.config({ path: path.join(__dirname, '../.env') });

const rawUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim().replace(/^["']|["']$/g, '');
const MONGODB_URI = rawUri || 'mongodb://localhost:27017/creditcardhunt1';
const EXCEL_PATH = path.resolve(__dirname, '../../data/CreditCardData.xlsx');

const VALID_NETWORKS = ['Visa', 'Mastercard', 'RuPay', 'Amex', 'Diners'];
const VALID_TIERS = ['Entry', 'Mid-Range', 'Premium', 'Super Premium', 'Ultra Premium'];

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function toStringSafe(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function splitList(value) {
  const text = toStringSafe(value);
  if (!text || /^none$/i.test(text)) return [];
  return text
    .split(/[•;,/\n]+|\s\|\s/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatRupeeAmount(value) {
  const num = Number(value);
  if (Number.isFinite(num) && num > 0) {
    return `₹${num.toLocaleString('en-IN')}`;
  }
  const text = toStringSafe(value);
  if (!text || /^none$/i.test(text) || /^0$/.test(text)) return 'NIL';
  return text;
}

function formatPercent(value, suffix = '%') {
  const num = Number(value);
  if (Number.isFinite(num)) {
    const pct = num > 0 && num < 1 ? num * 100 : num;
    return `${Number(pct.toFixed(2))}${suffix}`;
  }
  return toStringSafe(value);
}

function deriveTier(categoryText, annualFeeRaw) {
  const cat = toStringSafe(categoryText);
  const match = VALID_TIERS.find((t) => cat.toLowerCase().includes(t.toLowerCase()));
  if (match) return match;
  const fee = Number(annualFeeRaw) || 0;
  if (fee <= 0) return 'Entry';
  if (fee < 2000) return 'Mid-Range';
  if (fee < 5000) return 'Premium';
  if (fee < 15000) return 'Super Premium';
  return 'Ultra Premium';
}

function deriveCategories(categoryText, travel, shopping, fuel, dining) {
  const cats = new Set();
  const base = toStringSafe(categoryText);
  if (base) cats.add(base);
  if (toStringSafe(travel) && !/^none$/i.test(travel)) cats.add('Travel');
  if (toStringSafe(shopping) && !/^none$/i.test(shopping)) cats.add('Shopping');
  if (toStringSafe(fuel) && !/^none$/i.test(fuel)) cats.add('Fuel');
  if (toStringSafe(dining) && !/^none$/i.test(dining)) cats.add('Rewards');
  return cats.size > 0 ? Array.from(cats) : ['Rewards'];
}

function buildHighlights(row) {
  const candidates = [
    row['Key Benefits Summary'],
    row['Rewards Structure'],
    row['Travel Benefits'],
    row['Insurance Benefits'],
    row['Milestone Benefits'],
  ];
  const list = [];
  for (const item of candidates) {
    const text = toStringSafe(item);
    if (text && !/^none$/i.test(text)) list.push(text);
  }
  return list.length > 0 ? list : ['Standard credit card benefits'];
}

function buildEligibility(row) {
  const list = [];
  const age = toStringSafe(row['Eligibility']);
  if (age) list.push(`Age: ${age} years`);
  const cibil = toStringSafe(row['Credit Score Requirement']);
  if (cibil) list.push(`CIBIL score: ${cibil}`);
  const income = Number(row['Minimum Income Requirement']);
  if (Number.isFinite(income) && income > 0) {
    list.push(`Minimum income: ₹${income.toLocaleString('en-IN')}/year`);
  }
  return list.length > 0 ? list : ['Indian resident with valid documents'];
}

function buildDocumentsRequired() {
  return ['PAN Card', 'Aadhaar Card', 'Latest 3 months salary slips / ITR', 'Address proof'];
}

function pickNetwork() {
  return 'Visa';
}

function mapRowToCard(row) {
  const name = toStringSafe(row['Credit Card Name']);
  const bank = toStringSafe(row['Bank Name']);
  if (!name || !bank) return null;

  const annualFeeRaw = row['Annual Fee'];
  const joiningFeeRaw = row['Joining Fee'];
  const slug = slugify(`${bank}-${name}`);
  const rating = Number(row['Customer Rating']);
  const tier = deriveTier(row['Card Category'], annualFeeRaw);
  const category = deriveCategories(
    row['Card Category'],
    row['Travel Benefits'],
    row['Shopping Benefits'],
    row['Fuel Benefits'],
    row['Dining Benefits']
  );

  return {
    name,
    bank,
    bankSlug: slugify(bank),
    category,
    image: '💳',
    annualFee: formatRupeeAmount(annualFeeRaw),
    joiningFee: formatRupeeAmount(joiningFeeRaw),
    interestRate: formatPercent(row['Interest Rate (Monthly %)'], '% per month'),
    rewardRate: toStringSafe(row['Rewards Structure']) || 'As per bank policy',
    welcomeBonus: toStringSafe(row['Welcome Benefits']) || 'NIL',
    rating: Number.isFinite(rating) && rating > 0 ? Math.min(5, Math.max(0, rating)) : 4.0,
    reviewCount: 0,
    highlights: buildHighlights(row),
    bestFor: toStringSafe(row['Best For (type of user)']) || 'General use',
    network: pickNetwork(),
    tier,
    incomeRequired: Number(row['Minimum Income Requirement'])
      ? `₹${Number(row['Minimum Income Requirement']).toLocaleString('en-IN')}/year`
      : 'As per bank policy',
    loungeAccess: toStringSafe(row['Travel Benefits']) || 'Not specified',
    fuelSurcharge: toStringSafe(row['Fuel Benefits']) || 'Not specified',
    foreignMarkup: formatPercent(row['Foreign Transaction Fee'], '%'),
    featured: false,
    trending: false,
    slug,
    description: toStringSafe(row['Key Benefits Summary']) || `${name} from ${bank}`,
    pros: splitList(row['Pros (Advantages)']),
    cons: splitList(row['Cons (Disadvantages)']),
    eligibility: buildEligibility(row),
    documentsRequired: buildDocumentsRequired(),
  };
}

async function importExcel() {
  if (!fs.existsSync(EXCEL_PATH)) {
    console.error(`❌ Excel file not found: ${EXCEL_PATH}`);
    process.exit(1);
  }

  console.log('📂 Reading:', EXCEL_PATH);
  const wb = xlsx.readFile(EXCEL_PATH);
  const sheetName = wb.SheetNames[0];
  const rows = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
  console.log(`📑 Sheet "${sheetName}" has ${rows.length} rows`);

  await mongoose.connect(MONGODB_URI, mongoConnectOptions);
  const dbName = mongoose.connection.db.databaseName;
  console.log(`✅ Connected to MongoDB | database "${dbName}" | collection "CreditCardListing"`);

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  const seenSlugs = new Set();

  for (const row of rows) {
    const doc = mapRowToCard(row);
    if (!doc) {
      skipped++;
      continue;
    }
    if (seenSlugs.has(doc.slug)) {
      skipped++;
      continue;
    }
    seenSlugs.add(doc.slug);

    try {
      const result = await Card.findOneAndUpdate(
        { slug: doc.slug },
        { $set: { ...doc, active: true } },
        { upsert: true, new: true, runValidators: true, rawResult: true }
      );
      if (result?.lastErrorObject?.upserted) {
        inserted++;
      } else {
        updated++;
      }
    } catch (err) {
      skipped++;
      console.warn(`⚠️  Skipped "${doc.name}" (${doc.bank}): ${err.message}`);
    }
  }

  const total = await Card.countDocuments();
  console.log('');
  console.log('🎉 Import complete');
  console.log(`   Inserted: ${inserted}`);
  console.log(`   Updated:  ${updated}`);
  console.log(`   Skipped:  ${skipped}`);
  console.log(`   Collection "CreditCardListing" now has ${total} documents.`);

  await mongoose.disconnect();
  process.exit(0);
}

importExcel().catch((err) => {
  console.error('❌ Import failed:', err);
  process.exit(1);
});
