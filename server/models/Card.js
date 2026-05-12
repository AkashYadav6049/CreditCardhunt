const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    bank: { type: String, required: true },
    bankSlug: { type: String, required: true },
    category: [{ type: String, required: true }],
    image: { type: String, default: '💳' },
    annualFee: { type: String, required: true },
    joiningFee: { type: String, required: true },
    interestRate: { type: String, required: true },
    rewardRate: { type: String, required: true },
    welcomeBonus: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    reviewCount: { type: Number, required: true, default: 0 },
    highlights: [{ type: String }],
    bestFor: { type: String, required: true },
    network: {
      type: String,
      enum: ['Visa', 'Mastercard', 'RuPay', 'Amex', 'Diners'],
      required: true,
    },
    tier: {
      type: String,
      enum: ['Entry', 'Mid-Range', 'Premium', 'Super Premium', 'Ultra Premium'],
      required: true,
    },
    incomeRequired: { type: String, required: true },
    loungeAccess: { type: String, required: true },
    fuelSurcharge: { type: String, required: true },
    foreignMarkup: { type: String, required: true },
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    pros: [{ type: String }],
    cons: [{ type: String }],
    eligibility: [{ type: String }],
    documentsRequired: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    metaTitle: { type: String },
    metaDescription: { type: String },
    active: { type: Boolean, default: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'CreditCardListing' }
);

cardSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

cardSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

cardSchema.index({ name: 1, bank: 1 });
cardSchema.index({ category: 1 });
cardSchema.index({ bank: 1 });
cardSchema.index({ featured: 1, rating: -1 });

module.exports = mongoose.model('Card', cardSchema, 'CreditCardListing');
