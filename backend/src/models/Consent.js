const mongoose = require('mongoose');

const consentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dataTypes: [{
      type: String,
      enum: [
        'name', 'email', 'phone', 'aadhaar', 'pan', 'passport',
        'bank_account', 'credit_card', 'address', 'all',
      ],
    }],
    purpose: { type: String, required: true },
    aiProcessing: { type: Boolean, default: false },
    aiProviders: [{ type: String, enum: ['gemini', 'openai', 'internal'] }],
    dataRetention: { type: String, default: '30 days' },
    retentionPeriod: { type: String, enum: ['24h', '7d', '30d', '90d'], default: '30d' },
    dataSharing: { type: Boolean, default: false },
    processingLocation: { type: String, enum: ['cloud', 'local', 'org_server'], default: 'org_server' },
    policyAgreed: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'withdrawn', 'expired', 'pending'],
      default: 'active',
    },
    grantedAt: { type: Date, default: Date.now },
    withdrawnAt: { type: Date },
    expiresAt: { type: Date },
    scope: {
      type: String,
      enum: ['full', 'partial', 'minimal'],
      default: 'partial',
    },
    history: [{
      action: { type: String, enum: ['granted', 'withdrawn', 'modified', 'renewed'] },
      timestamp: { type: Date, default: Date.now },
      details: String,
    }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consent', consentSchema);
