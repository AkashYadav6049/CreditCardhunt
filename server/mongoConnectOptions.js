/** Mongoose connect options (e.g. IPv4 preference for Atlas on some Windows setups). */
module.exports = {
  serverSelectionTimeoutMS: 20_000,
  family: 4,
};
