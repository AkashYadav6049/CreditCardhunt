const express = require('express');
const router = express.Router();
const Card = require('../models/Card');
const { requireAuth, requireCollectionWrite } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const {
      category,
      bank,
      tier,
      network,
      featured,
      trending,
      search,
      sortBy = 'featured',
      limit = 200,
    } = req.query;

    const parsedLimit = parseInt(limit, 10);
    const safeLimit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 500) : 200;

    let query = { active: true };

    if (category) query.category = category;
    if (bank) query.bank = bank;
    if (tier) query.tier = tier;
    if (network) query.network = network;
    if (featured === 'true') query.featured = true;
    if (trending === 'true') query.trending = true;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bank: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    let sort = {};
    switch (sortBy) {
      case 'rating':
        sort.rating = -1;
        break;
      case 'reviews':
        sort.reviewCount = -1;
        break;
      case 'name':
        sort.name = 1;
        break;
      default:
        sort.featured = -1;
        sort.rating = -1;
    }

    const [cards, total] = await Promise.all([
      Card.find(query).sort(sort).limit(safeLimit),
      Card.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: cards.length,
      total,
      data: cards,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    const card = await Card.findOne({ slug: req.params.slug, active: true });
    if (!card) {
      return res.status(404).json({ success: false, error: 'Card not found' });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, error: 'Card not found' });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/', requireAuth, requireCollectionWrite('CreditCardListing'), async (req, res) => {
  try {
    const card = new Card({
      ...req.body,
      createdBy: req.admin._id,
      updatedBy: req.admin._id,
    });
    await card.save();
    res.status(201).json({ success: true, data: card });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/:id', requireAuth, requireCollectionWrite('CreditCardListing'), async (req, res) => {
  try {
    req.body.lastUpdated = Date.now();
    req.body.updatedBy = req.admin._id;
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!card) {
      return res.status(404).json({ success: false, error: 'Card not found' });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/:id', requireAuth, requireCollectionWrite('CreditCardListing'), async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(
      req.params.id,
      { active: false, updatedBy: req.admin._id },
      { new: true }
    );
    if (!card) {
      return res.status(404).json({ success: false, error: 'Card not found' });
    }
    res.json({ success: true, message: 'Card deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
