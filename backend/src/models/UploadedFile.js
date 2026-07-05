const mongoose = require('mongoose');

const uploadedFileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    fileType: {
      type: String,
      enum: ['text', 'pdf', 'docx', 'csv', 'image', 'other'],
      default: 'other',
    },
    extractedText: { type: String, default: '' },
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'scanned', 'failed'],
      default: 'uploaded',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UploadedFile', uploadedFileSchema);
