function trimQuotes(value) {
  return String(value || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

/**
 * Resolve MongoDB URI from MONGODB_URI / MONGO_URI or split Hostinger-friendly vars.
 */
function resolveMongoUri() {
  const direct = trimQuotes(process.env.MONGODB_URI || process.env.MONGO_URI);
  if (direct) {
    return direct;
  }

  const user = trimQuotes(process.env.MONGODB_USER);
  const password = trimQuotes(process.env.MONGODB_PASSWORD);
  const hosts = trimQuotes(process.env.MONGODB_HOST);
  const database = trimQuotes(process.env.MONGODB_DATABASE || 'creditcardhunt1');
  const replicaSet = trimQuotes(process.env.MONGODB_REPLICA_SET || 'atlas-tn6gc5-shard-0');

  if (user && password && hosts) {
    const encodedUser = encodeURIComponent(user);
    const encodedPass = encodeURIComponent(password);
    return (
      `mongodb://${encodedUser}:${encodedPass}@${hosts}/${database}` +
      `?tls=true&authSource=admin&replicaSet=${encodeURIComponent(replicaSet)}&appName=CreditCardhunt1`
    );
  }

  return '';
}

function describeMongoConfig() {
  const uri = resolveMongoUri();
  if (!uri) {
    return { configured: false, source: 'none', length: 0 };
  }
  if (trimQuotes(process.env.MONGODB_URI || process.env.MONGO_URI)) {
    return { configured: true, source: 'MONGODB_URI', length: uri.length };
  }
  return { configured: true, source: 'MONGODB_USER+PASSWORD+HOST', length: uri.length };
}

module.exports = { resolveMongoUri, describeMongoConfig };
