const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

/** Keys from production.env always win in production (fixes bad/empty hPanel overrides on www). */
const PRODUCTION_FORCE_KEYS = new Set([
  'MONGODB_URI',
  'MONGODB_USER',
  'MONGODB_PASSWORD',
  'MONGODB_HOST',
  'MONGODB_DATABASE',
  'MONGODB_REPLICA_SET',
  'JWT_SECRET',
  'ALLOWED_ORIGINS',
  'SUPER_ADMIN_EMAIL',
  'SUPER_ADMIN_PASSWORD',
  'SUPER_ADMIN_NAME',
  'SYNC_SUPER_ADMIN_ON_START',
  'NODE_ENV',
]);

function applyParsedEnv(parsed, { forceKeys = false } = {}) {
  for (const [key, value] of Object.entries(parsed)) {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) continue;
    const current = process.env[key];
    const currentEmpty = current === undefined || String(current).trim() === '';
    if (forceKeys && PRODUCTION_FORCE_KEYS.has(key)) {
      process.env[key] = trimmed;
    } else if (currentEmpty) {
      process.env[key] = trimmed;
    }
  }
}

/** Load env files; hPanel wins only for non-empty values unless production.env forces core keys. */
function loadEnvFiles() {
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, '.env'),
    path.join(cwd, 'hostinger.env'),
    path.join(cwd, '.env.production'),
    path.join(cwd, 'server', '.env'),
    path.join(__dirname, '.env'),
  ];

  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    applyParsedEnv(dotenv.parse(fs.readFileSync(filePath)));
  }

  const productionPath = path.join(cwd, 'production.env');
  if (fs.existsSync(productionPath)) {
    applyParsedEnv(dotenv.parse(fs.readFileSync(productionPath)), {
      forceKeys: process.env.NODE_ENV === 'production',
    });
  }
}

module.exports = { loadEnvFiles };
