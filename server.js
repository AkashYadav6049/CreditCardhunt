/**
 * Hostinger / Node.js hosting entry point.
 * Starts Express API and serves the Vite build from dist/.
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const { loadEnvFiles } = require('./server/loadEnv.js');
loadEnvFiles();

const { describeMongoConfig } = require('./server/lib/resolveMongoUri.js');
const mongoCfg = describeMongoConfig();
if (mongoCfg.configured) {
  console.log(`📡 MongoDB config: ${mongoCfg.source} (${mongoCfg.length} chars)`);
} else {
  console.error(
    '❌ MongoDB not configured. Set MONGODB_URI in hPanel or ensure production.env exists, then redeploy.',
  );
}

const { startServer, initPromise } = require('./server/index.js');

initPromise
  .then(() => {
    startServer();
  })
  .catch((err) => {
    console.error('⚠️  MongoDB not ready at startup:', err.message || err);
    console.error('   Server will start; /api/health shows status. Retrying connection in background.');
    startServer();
  });
