const mongoose = require('mongoose');

const sensitiveItemSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'name', 'email', 'phone', 'aadhaar', 'pan', 'passport',
      'bank_account', 'credit_card', 'address', 'ssn', 'other',
    ],
    required: true,
  },
  value: { type: String, required: true },
  maskedValue: { type: String, default: '' },
  position: { start: Number, end: Number },
  confidence: { type: Number, default: 0.9 },
  classification: {
    type: String,
    enum: ['public', 'internal', 'confidential', 'highly_confidential'],
    default: 'confidential',
  },
});

const scanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedFile' },
    originalText: { type: String, required: true },
    anonymizedText: { type: String, default: '' },
    sensitiveItems: [sensitiveItemSchema],
    classification: {
      type: String,
      enum: ['public', 'internal', 'confidential', 'highly_confidential'],
      default: 'internal',
    },
    privacyScore: { type: Number, default: 0, min: 0, max: 100 },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    recommendations: [{ type: String }],
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scan', scanSchema);
