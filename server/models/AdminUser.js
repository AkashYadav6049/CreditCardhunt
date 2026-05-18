const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['super-admin', 'team-member'], required: true },
    /** Per-collection access for team members: read | write */
    collectionPermissions: [
      {
        collection: { type: String, required: true },
        access: { type: String, enum: ['read', 'write'], required: true },
      },
    ],
    active: { type: Boolean, default: true },
    lastLogin: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  },
  { timestamps: true }
);

adminUserSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

adminUserSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

/** Collection name in MongoDB (matches Atlas/Compass "adminusers"). Password is stored as passwordHash (bcrypt), never plain text. */
module.exports = mongoose.model('AdminUser', adminUserSchema, 'adminusers');
