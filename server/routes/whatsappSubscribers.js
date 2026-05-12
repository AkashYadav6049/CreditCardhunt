const express = require('express');
const router = express.Router();
const WhatsappSubscriber = require('../models/WhatsappSubscriber');

function normalizeNumber(raw) {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) return '';
  return cleaned;
}

router.post('/', async (req, res) => {
  try {
    const number = normalizeNumber(req.body.number);

    if (!number) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid WhatsApp number (7-15 digits).',
      });
    }

    const existing = await WhatsappSubscriber.findOne({ number });
    if (existing) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: 'We already have your WhatsApp number — we will keep you updated.',
        data: { _id: existing._id, number: existing.number },
      });
    }

    const subscriber = await WhatsappSubscriber.create({
      number,
      source: req.body.source || 'footer-newsletter',
    });

    res.status(201).json({
      success: true,
      message: 'we can update you whatsapp and help you find best credit card for you',
      data: { _id: subscriber._id, number: subscriber.number },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: 'We already have your WhatsApp number — we will keep you updated.',
      });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
