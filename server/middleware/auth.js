const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const { canReadCollection, canWriteCollection } = require('../lib/collectionPermissions');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-in-production';

function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7);
}

async function requireAuth(req, res, next) {
  try {
    const token = getTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = await AdminUser.findById(decoded.id);

    if (!admin || !admin.active) {
      return res.status(401).json({ success: false, error: 'Your account is inactive or missing' });
    }

    req.admin = admin;
    req.tokenPayload = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, error: 'You do not have permission to perform this action' });
    }

    next();
  };
}

/** Team members need write access on this MongoDB collection (super-admin always allowed). */
function requireCollectionWrite(collectionName) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (!canWriteCollection(req.admin, collectionName)) {
      return res.status(403).json({
        success: false,
        error: `You do not have write access to the "${collectionName}" collection.`,
      });
    }
    next();
  };
}

function requireCollectionRead(collectionName) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (!canReadCollection(req.admin, collectionName)) {
      return res.status(403).json({
        success: false,
        error: `You do not have read access to the "${collectionName}" collection.`,
      });
    }
    next();
  };
}

function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin._id.toString(),
      role: admin.role,
      email: admin.email,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

/** Email of the bootstrap super admin from server/.env (trimmed, lowercased). */
function getBootstrapSuperAdminEmail() {
  return (process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
}

/**
 * After requireAuth + requireRole('super-admin'): only the bootstrap account from SUPER_ADMIN_EMAIL may use DB routes.
 */
function requireBootstrapSuperAdminEmail(req, res, next) {
  const envEmail = getBootstrapSuperAdminEmail();
  if (!envEmail) {
    return res.status(503).json({
      success: false,
      error: 'Database browser is disabled: set SUPER_ADMIN_EMAIL in server/.env.',
    });
  }
  if (!req.admin || req.admin.email.toLowerCase() !== envEmail) {
    return res.status(403).json({
      success: false,
      error: 'Database browser is only available when signed in as SUPER_ADMIN_EMAIL from server/.env.',
    });
  }
  next();
}

module.exports = {
  requireAuth,
  requireRole,
  requireCollectionWrite,
  requireCollectionRead,
  requireBootstrapSuperAdminEmail,
  getBootstrapSuperAdminEmail,
  signAdminToken,
};
