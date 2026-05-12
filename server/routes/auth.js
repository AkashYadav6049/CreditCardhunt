const express = require('express');
const AdminUser = require('../models/AdminUser');
const { requireAuth, signAdminToken } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const admin = await AdminUser.findOne({ email: email.toLowerCase().trim(), active: true });

    if (!admin) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isValid = await admin.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = signAdminToken(admin);

    return res.json({
      success: true,
      data: {
        token,
        user: admin,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ success: true, data: req.admin });
});

router.post('/logout', requireAuth, async (req, res) => {
  return res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
