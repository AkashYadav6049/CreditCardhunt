const express = require('express');
const router = express.Router();
const FormDesignSubmission = require('../models/FormDesignSubmission');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, async (req, res) => {
  try {
    const submission = await FormDesignSubmission.create({
      name: req.body.name || '',
      descriptionHtml: req.body.descriptionHtml || '',
      bank: req.body.bank || '',
      network: req.body.network || '',
      applyUrl: req.body.applyUrl || '',
      activeTieUp: req.body.activeTieUp === 'not-active' ? 'not-active' : 'active',
      tieUpUrl: req.body.activeTieUp === 'not-active' ? '' : req.body.tieUpUrl || '',
      keyHighlightsHtml: req.body.keyHighlightsHtml || '',
      prosConsHtml: req.body.prosConsHtml || '',
      annualFee: req.body.annualFee || '',
      rewardRate: req.body.rewardRate || '',
      welcomeBonus: req.body.welcomeBonus || '',
      loungeAccess: req.body.loungeAccess || '',
      feesChargesHtml: req.body.feesChargesHtml || '',
      documentsRequiredHtml: req.body.documentsRequiredHtml || '',
      eligibilityCriteriaHtml: req.body.eligibilityCriteriaHtml || '',
    });

    res.status(201).json({ success: true, data: submission });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
