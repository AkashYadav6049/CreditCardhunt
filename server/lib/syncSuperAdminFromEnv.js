/**
 * Writes SUPER_ADMIN_* from server/.env into MongoDB collection `adminusers`
 * (password stored as bcrypt hash). Requires an active mongoose connection.
 */
const bcrypt = require('bcrypt');
const AdminUser = require('../models/AdminUser');

async function syncSuperAdminFromEnv() {
  const emailRaw = process.env.SUPER_ADMIN_EMAIL;
  const password = (process.env.SUPER_ADMIN_PASSWORD || '').trim();
  const name = (process.env.SUPER_ADMIN_NAME || 'Super Admin').trim() || 'Super Admin';

  if (!emailRaw || !password) {
    console.warn('⚠️  syncSuperAdminFromEnv: SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD missing — skipped.');
    return;
  }

  const email = emailRaw.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(password, 10);

  const byEmail = await AdminUser.findOne({ email });
  if (byEmail) {
    byEmail.passwordHash = passwordHash;
    byEmail.name = name;
    byEmail.role = 'super-admin';
    byEmail.active = true;
    await byEmail.save();
    console.log(`✅ adminusers: updated super admin ${email}`);
    return;
  }

  const existingSuper = await AdminUser.findOne({ role: 'super-admin', active: true }).sort({ createdAt: 1 });

  if (existingSuper) {
    const previousEmail = existingSuper.email;
    existingSuper.email = email;
    existingSuper.passwordHash = passwordHash;
    existingSuper.name = name;
    existingSuper.active = true;
    await existingSuper.save();
    console.log(`✅ adminusers: super admin ${previousEmail} → ${email}`);
    return;
  }

  await AdminUser.create({
    name,
    email,
    passwordHash,
    role: 'super-admin',
    active: true,
  });
  console.log(`✅ adminusers: created super admin ${email}`);
}

module.exports = { syncSuperAdminFromEnv };
