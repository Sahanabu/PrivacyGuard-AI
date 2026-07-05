const mongoose = require('mongoose');

const aiRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' },
    provider: { type: String, enum: ['gemini', 'openai'], default: 'gemini' },
    originalPrompt: { type: String, required: true },
    sanitizedPrompt: { type: String, default: '' },
    response: { type: String, default: '' },
    consentVerified: { type: Boolean, default: false },
    riskScore: { type: Number, default: 0 },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    piiRemoved: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'blocked', 'completed', 'failed'],
      default: 'pending',
    },
    blockedReason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AIRequest', aiRequestSchema);
