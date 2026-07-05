const mongoose = require('mongoose');

const complianceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' },
    framework: {
      type: String,
      enum: ['gdpr', 'dpdp', 'iso27001', 'hipaa'],
      required: true,
    },
    score: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['compliant', 'partial', 'non_compliant'],
      default: 'partial',
    },
    findings: [{
      category: String,
      severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
      description: String,
      recommendation: String,
      resolved: { type: Boolean, default: false },
    }],
    report: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Compliance', complianceSchema);
