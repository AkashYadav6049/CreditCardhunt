const express = require('express');
const router = express.Router();
const Card = require('../models/Card');

router.get('/', async (req, res) => {
  try {
    const bankCounts = await Card.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$bank', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const banks = bankCounts.map((bank) => ({
      name: bank._id,
      slug: bank._id.toLowerCase().replace(/\s+/g, '-'),
      cardCount: bank.count,
    }));

    res.json({ success: true, data: banks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:bankSlug', async (req, res) => {
  try {
    const bankName = req.params.bankSlug.replace(/-/g, ' ');
    const cards = await Card.find({
      bank: { $regex: new RegExp(bankName, 'i') },
      active: true,
    }).sort({ featured: -1, rating: -1 });

    res.json({ success: true, count: cards.length, data: cards });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
