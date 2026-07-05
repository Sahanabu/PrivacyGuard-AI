const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['privacy', 'compliance', 'risk', 'audit', 'ai_activity'],
      required: true,
    },
    title: { type: String, required: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    format: { type: String, enum: ['json', 'pdf', 'csv'], default: 'json' },
    filePath: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
