const express = require('express');
const AdminUser = require('../models/AdminUser');
const { requireAuth, signAdminToken } = require('../middleware/auth');
const { getPermissionsForClient, hasAnyDatabaseAccess } = require('../lib/collectionPermissions');

const router = express.Router();

function adminToPublicJson(admin) {
  if (!admin) return null;
  const permissions = getPermissionsForClient(admin);
  return {
    _id: admin._id != null ? String(admin._id) : undefined,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    active: admin.active,
    lastLogin: admin.lastLogin,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
    collectionPermissions: permissions.collections,
    databaseAccess: permissions.databaseAccess,
    canManageCards: permissions.canManageCards,
  };
}

router.post('/login', async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const admin = await AdminUser.findOne({ email, active: true });

    if (!admin) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    let isValid = false;
    try {
      isValid = await admin.comparePassword(password);
    } catch {
      return res.status(500).json({
        success: false,
        error: 'Account data is invalid. Run: cd server && npm run sync-admin',
      });
    }
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    let token;
    try {
      token = signAdminToken(admin);
    } catch {
      return res.status(500).json({
        success: false,
        error: 'Could not create session token. Set a strong JWT_SECRET in server/.env and restart.',
      });
    }

    return res.json({
      success: true,
      data: {
        token,
        user: adminToPublicJson(admin),
      },
    });
  } catch (error) {
    const msg = error && error.message ? String(error.message) : 'Login failed';
    return res.status(500).json({ success: false, error: msg });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    return res.json({ success: true, data: adminToPublicJson(req.admin) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message || 'Failed to load profile' });
  }
});

/** Tells the SPA whether this session may use /database (collection permissions). */
router.get('/database-browser-access', requireAuth, async (req, res) => {
  const allowed = hasAnyDatabaseAccess(req.admin);
  const permissions = getPermissionsForClient(req.admin);
  return res.json({
    success: true,
    data: {
      allowed,
      envConfigured: true,
      collections: permissions.collections,
    },
  });
});

router.post('/logout', requireAuth, async (req, res) => {
  return res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
