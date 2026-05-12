const mongoose = require('mongoose');

const whatsappSubscriberSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, trim: true },
    source: { type: String, default: 'footer-newsletter' },
  },
  { timestamps: true, collection: 'whatsapp.No' }
);

whatsappSubscriberSchema.index({ number: 1 }, { unique: true });

module.exports = mongoose.model('WhatsappSubscriber', whatsappSubscriberSchema, 'whatsapp.No');
