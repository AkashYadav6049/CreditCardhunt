const express = require('express');
const mongoose = require('mongoose');
const BlogSubmission = require('../models/BlogSubmission');

const router = express.Router();

function getDb(res) {
  const db = mongoose.connection.db;
  if (!db) {
    res.status(503).json({ success: false, error: 'Database is not connected yet' });
    return null;
  }
  return db;
}

/** Public: latest active tie-up from CreditCardListing (form submissions with activeTieUp). */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const db = getDb(res);
    if (!db) return;

    const rows = await db
      .collection('CreditCardListing')
      .find(
        {
          activeTieUp: 'active',
          $or: [
            { tieUpUrl: { $exists: true, $nin: [null, ''] } },
            { applyUrl: { $exists: true, $nin: [null, ''] } },
          ],
        },
        { projection: { tieUpUrl: 1, applyUrl: 1, name: 1, updatedAt: 1, createdAt: 1 } }
      )
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(1)
      .toArray();

    const doc = rows[0];
    const tieUpUrl = String(doc?.tieUpUrl || '').trim();
    const applyUrl = String(doc?.applyUrl || '').trim();
    const link = tieUpUrl || applyUrl;

    if (!doc || !link) {
      return res.json({
        success: true,
        data: { campaignActive: false },
      });
    }

    res.json({
      success: true,
      data: {
        campaignActive: true,
        tieUpUrl: link,
        applyUrl: applyUrl || link,
        cardName: doc.name ? String(doc.name) : '',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/** Public: lead capture when campaign / tie-up is not active. */
router.post('/leads', async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const contactNumber = String(req.body.contactNumber || '').trim();
    const salaryRange = String(req.body.salaryRange || '').trim();
    const cityState = String(req.body.cityState || '').trim();

    if (!fullName || !contactNumber || !salaryRange || !cityState) {
      return res.status(400).json({
        success: false,
        error: 'Full name, contact number, salary range, and city & state are required.',
      });
    }

    const leadId = new mongoose.Types.ObjectId();
    const lead = await BlogSubmission.create({
      docType: 'campaign-lead',
      slug: `campaign-lead-${leadId.toString()}`,
      fullName,
      contactNumber,
      salaryRange,
      cityState,
      source: req.body.source || 'apply-now-popup',
    });

    res.status(201).json({
      success: true,
      message:
        'Your detail successfully submitted. We will find best credit card for your range.',
      data: { _id: lead._id },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
