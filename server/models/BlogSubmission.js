const mongoose = require('mongoose');

const blogSubmissionSchema = new mongoose.Schema(
  {
    /** `post` = editorial blog; `campaign-lead` = apply-now popup form (same collection per product choice). */
    docType: {
      type: String,
      enum: ['post', 'campaign-lead'],
      default: 'post',
    },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    bodyHtml: { type: String, default: '' },
    faqHtml: { type: String, default: '' },
    slug: { type: String, required: true, trim: true, lowercase: true },
    /** Pop-up lead capture (when docType is campaign-lead) */
    fullName: { type: String, trim: true },
    contactNumber: { type: String, trim: true },
    salaryRange: { type: String, trim: true },
    cityState: { type: String, trim: true },
    source: { type: String, trim: true },
  },
  { timestamps: true, collection: 'Blog' }
);

blogSubmissionSchema.index({ slug: 1 }, { unique: true });

/** Blog listing: only editorial posts (legacy docs have no docType). */
blogSubmissionSchema.statics.postQuery = function postQuery() {
  return { $or: [{ docType: 'post' }, { docType: { $exists: false } }] };
};

module.exports = mongoose.model('BlogSubmission', blogSubmissionSchema, 'Blog');
