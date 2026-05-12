const mongoose = require('mongoose');

const formDesignSubmissionSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    descriptionHtml: { type: String, default: '' },
    bank: { type: String, default: '' },
    network: { type: String, default: '' },
    applyUrl: { type: String, default: '' },
    activeTieUp: { type: String, enum: ['active', 'not-active'], default: 'active' },
    tieUpUrl: { type: String, default: '' },
    keyHighlightsHtml: { type: String, default: '' },
    prosConsHtml: { type: String, default: '' },
    annualFee: { type: String, default: '' },
    rewardRate: { type: String, default: '' },
    welcomeBonus: { type: String, default: '' },
    loungeAccess: { type: String, default: '' },
    feesChargesHtml: { type: String, default: '' },
    documentsRequiredHtml: { type: String, default: '' },
    eligibilityCriteriaHtml: { type: String, default: '' },
  },
  { timestamps: true, collection: 'CreditCardListing' }
);

module.exports = mongoose.model('FormDesignSubmission', formDesignSubmissionSchema, 'CreditCardListing');
