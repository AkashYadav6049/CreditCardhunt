const express = require('express');
const router = express.Router();
const BlogSubmission = require('../models/BlogSubmission');
const { requireAuth, requireCollectionWrite } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const rows = await BlogSubmission.find(BlogSubmission.postQuery())
      .sort({ createdAt: -1 })
      .select('title subtitle slug bodyHtml faqHtml createdAt')
      .lean();

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/by-slug/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '')
      .trim()
      .toLowerCase();
    const doc = await BlogSubmission.findOne({ slug, ...BlogSubmission.postQuery() }).lean();

    if (!doc) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/', requireAuth, requireCollectionWrite('Blog'), async (req, res) => {
  try {
    const slug = String(req.body.slug || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');

    if (!slug) {
      return res.status(400).json({ success: false, error: 'URL slug is required' });
    }

    const submission = await BlogSubmission.create({
      docType: 'post',
      title: req.body.title || '',
      subtitle: req.body.subtitle || '',
      bodyHtml: req.body.bodyHtml || '',
      faqHtml: req.body.faqHtml || '',
      slug,
    });

    res.status(201).json({ success: true, data: submission });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'A post with this URL slug already exists' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
