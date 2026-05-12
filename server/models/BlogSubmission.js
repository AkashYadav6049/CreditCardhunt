const mongoose = require('mongoose');

const blogSubmissionSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    bodyHtml: { type: String, default: '' },
    faqHtml: { type: String, default: '' },
    slug: { type: String, required: true, trim: true, lowercase: true },
  },
  { timestamps: true, collection: 'Blog' }
);

blogSubmissionSchema.index({ slug: 1 }, { unique: true });

module.exports = mongoose.model('BlogSubmission', blogSubmissionSchema, 'Blog');
