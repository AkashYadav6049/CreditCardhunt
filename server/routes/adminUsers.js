const express = require('express');
const bcrypt = require('bcrypt');
const AdminUser = require('../models/AdminUser');
const { requireAuth, requireRole } = require('../middleware/auth');
const { normalizeCollectionPermissions } = require('../lib/collectionPermissions');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('super-admin'));

router.get('/', async (req, res) => {
  try {
    const users = await AdminUser.find().sort({ role: 1, createdAt: -1 });
    return res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, password, role = 'team-member', collectionPermissions } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await AdminUser.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ success: false, error: 'An admin account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const resolvedRole = role === 'super-admin' ? 'super-admin' : 'team-member';

    const user = await AdminUser.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: resolvedRole,
      collectionPermissions:
        resolvedRole === 'super-admin' ? [] : normalizeCollectionPermissions(collectionPermissions),
      createdBy: req.admin._id,
      active: true,
    });

    return res.status(201).json({ success: true, data: user });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, email, password, role, active, collectionPermissions } = req.body;

    const user = await AdminUser.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Admin user not found' });
    }

    if (name !== undefined) user.name = name.trim();
    if (email !== undefined) user.email = email.toLowerCase().trim();
    if (role !== undefined) user.role = role === 'super-admin' ? 'super-admin' : 'team-member';
    if (active !== undefined) user.active = Boolean(active);
    if (password) user.passwordHash = await bcrypt.hash(password, 10);
    if (collectionPermissions !== undefined) {
      user.collectionPermissions =
        user.role === 'super-admin' ? [] : normalizeCollectionPermissions(collectionPermissions);
    }
    if (role === 'super-admin') {
      user.collectionPermissions = [];
    }

    await user.save();

    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.admin._id.toString() === req.params.id) {
      return res.status(400).json({ success: false, error: 'You cannot deactivate your own account' });
    }

    const user = await AdminUser.findByIdAndUpdate(req.params.id, { active: false }, { new: true });

    if (!user) {
      return res.status(404).json({ success: false, error: 'Admin user not found' });
    }

    return res.json({ success: true, message: 'Admin user deactivated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
