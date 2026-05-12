const mongoose = require('mongoose');

const campaignLeadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    contactNumber: { type: String, required: true, trim: true },
    salaryRange: { type: String, required: true, trim: true },
    cityState: { type: String, required: true, trim: true },
    source: { type: String, default: 'home-campaign-popup' },
  },
  { timestamps: true, collection: 'CampaignLeads' }
);

module.exports = mongoose.model('CampaignLead', campaignLeadSchema, 'CampaignLeads');
