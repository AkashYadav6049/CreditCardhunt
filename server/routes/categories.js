const express = require('express');
const router = express.Router();
const Card = require('../models/Card');

router.get('/', async (req, res) => {
  try {
    const categoryCounts = await Card.aggregate([
      { $match: { active: true } },
      { $unwind: '$category' },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const categories = categoryCounts.map((cat) => ({
      name: cat._id,
      slug: cat._id.toLowerCase().replace(/\s+/g, '-'),
      count: cat.count,
    }));

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
