const serverless = require('serverless-http');
const { app, initPromise } = require('../server/index');

const handler = serverless(app);

function rewriteApiPath(req) {
  const baseUrl = new URL(req.url, 'http://localhost');
  const originalPath = baseUrl.searchParams.get('path');

  if (originalPath) {
    baseUrl.searchParams.delete('path');
    baseUrl.pathname = `/${originalPath}`;
    req.url = `${baseUrl.pathname}${baseUrl.search}`;
  }
}

module.exports = async (req, res) => {
  rewriteApiPath(req);
  await initPromise;
  return handler(req, res);
};