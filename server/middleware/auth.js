const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');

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

module.exports = {
  requireAuth,
  requireRole,
  signAdminToken,
};
