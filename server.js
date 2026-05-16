/**
 * Hostinger / Node.js hosting entry point.
 * Starts Express API and serves the Vite build from dist/.
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const { startServer } = require('./server/index.js');
startServer();
