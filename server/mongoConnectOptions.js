/** Mongoose connect options — tuned for Atlas + Hostinger (Linux). */
const options = {
  serverSelectionTimeoutMS: 30_000,
  connectTimeoutMS: 30_000,
};

/** IPv4-only helps some Windows dev setups; disable on cloud (Hostinger/Linux). */
const forceIpv4 =
  process.env.MONGO_FORCE_IPV4 === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.platform === 'win32' && process.env.MONGO_FORCE_IPV4 !== 'false');

if (forceIpv4) {
  options.family = 4;
}

module.exports = options;
