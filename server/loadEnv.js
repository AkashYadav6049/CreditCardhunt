const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

/** Load env files without overriding variables already set by the host (hPanel). */
function loadEnvFiles() {
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, '.env'),
    path.join(cwd, 'hostinger.env'),
    path.join(cwd, 'production.env'),
    path.join(cwd, '.env.production'),
    path.join(cwd, 'server', '.env'),
    path.join(__dirname, '.env'),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      dotenv.config({ path: filePath, override: false });
    }
  }
}

module.exports = { loadEnvFiles };
