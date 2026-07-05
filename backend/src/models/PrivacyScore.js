const mongoose = require('mongoose');

const privacyScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    privacyScore: { type: Number, default: 0, min: 0, max: 100 },
    aiTrustScore: { type: Number, default: 0, min: 0, max: 100 },
    complianceScore: { type: Number, default: 0, min: 0, max: 100 },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    sensitiveDataCount: { type: Number, default: 0 },
    consentCoverage: { type: Number, default: 0 },
    encryptionStatus: { type: Number, default: 0 },
    aiRequestCount: { type: Number, default: 0 },
    metrics: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PrivacyScore', privacyScoreSchema);
