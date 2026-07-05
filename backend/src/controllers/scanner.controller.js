const { validationResult } = require('express-validator');
const Scan = require('../models/Scan');
const UploadedFile = require('../models/UploadedFile');
const PrivacyScore = require('../models/PrivacyScore');
const Consent = require('../models/Consent');
const { detectPII } = require('../services/privacy/piiDetector');
const { classifyData } = require('../services/privacy/dataClassifier');
const { anonymize } = require('../services/privacy/anonymizer');
const { calculatePrivacyScore, generateRecommendations } = require('../services/privacy/riskAnalyzer');
const { extractText } = require('../services/parser');
const { getPrivacyRecommendations } = require('../services/ai/chatbot.service');
const { createAuditLog } = require('../middleware/logger.middleware');
const { alertHighRiskScan } = require('../services/alerts/alert.service');

const processScan = async (userId, text, fileId = null) => {
  const sensitiveItems = detectPII(text);
  const classification = classifyData(sensitiveItems, text.length);
  const anonymizedText = sensitiveItems.length ? anonymize(text, sensitiveItems) : text;

  const consents = await Consent.find({ userId, status: 'active' });
  const consentCoverage = consents.length ? 80 : 30;

  const encryptedCount = sensitiveItems.filter(
    (s) => s.classification === 'highly_confidential'
  ).length;
  const encryptionRate = sensitiveItems.length
    ? Math.round((encryptedCount / sensitiveItems.length) * 100)
    : 100;

  const scores = calculatePrivacyScore({
    sensitiveCount: sensitiveItems.length,
    consentCoverage,
    encryptionRate,
    classification,
    aiRequestCount: 0,
    complianceViolations: consentCoverage < 80 ? 1 : 0,
  });

  const recommendations = generateRecommendations({
    sensitiveCount: sensitiveItems.length,
    consentCoverage,
    encryptionRate,
    classification,
    aiRequestCount: 0,
  });

  const scan = await Scan.create({
    userId,
    fileId,
    originalText: text,
    anonymizedText,
    sensitiveItems,
    classification,
    privacyScore: scores.privacyScore,
    riskLevel: scores.riskLevel,
    recommendations,
    status: 'completed',
  });

  await PrivacyScore.findOneAndUpdate(
    { userId },
    {
      privacyScore: scores.privacyScore,
      aiTrustScore: scores.aiTrustScore,
      complianceScore: scores.complianceScore,
      riskLevel: scores.riskLevel,
      sensitiveDataCount: sensitiveItems.length,
      consentCoverage,
      encryptionStatus: encryptionRate,
    },
    { upsert: true, new: true }
  );

  await alertHighRiskScan(userId, scan).catch(() => {});

  return scan;
};

exports.scanText = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ success: false, message: 'Text content is required' });
    }

    const scan = await processScan(req.user._id, text);

    await createAuditLog({
      userId: req.user._id,
      action: 'scan',
      resourceId: scan._id.toString(),
      details: { sensitiveCount: scan.sensitiveItems.length },
    });

    res.status(201).json({ success: true, data: scan });
  } catch (error) {
    next(error);
  }
};

exports.uploadAndScan = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { text, fileType } = await extractText(
      req.file.path,
      req.file.mimetype,
      req.file.originalname
    );

    const uploadedFile = await UploadedFile.create({
      userId: req.user._id,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      fileType,
      extractedText: text,
      status: 'scanned',
    });

    const scan = await processScan(req.user._id, text, uploadedFile._id);

    await createAuditLog({
      userId: req.user._id,
      action: 'upload',
      resourceId: uploadedFile._id.toString(),
      details: { fileName: req.file.originalname },
    });

    res.status(201).json({ success: true, data: { scan, file: uploadedFile } });
  } catch (error) {
    next(error);
  }
};

exports.getScans = async (req, res, next) => {
  try {
    const scans = await Scan.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-originalText');
    res.json({ success: true, data: scans });
  } catch (error) {
    next(error);
  }
};

exports.getScanById = async (req, res, next) => {
  try {
    const scan = await Scan.findOne({ _id: req.params.id, userId: req.user._id });
    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan not found' });
    }
    res.json({ success: true, data: scan });
  } catch (error) {
    next(error);
  }
};

exports.getAIRecommendations = async (req, res, next) => {
  try {
    const scan = await Scan.findOne({ _id: req.params.id, userId: req.user._id });
    if (!scan) {
      return res.status(404).json({ success: false, message: 'Scan not found' });
    }

    const types = [...new Set(scan.sensitiveItems.map((s) => s.type))];
    const recommendations = await getPrivacyRecommendations({
      sensitiveCount: scan.sensitiveItems.length,
      classification: scan.classification,
      riskLevel: scan.riskLevel,
      privacyScore: scan.privacyScore,
      types,
    });

    res.json({ success: true, data: { recommendations, scan } });
  } catch (error) {
    next(error);
  }
};

exports.getUploadedFiles = async (req, res, next) => {
  try {
    const files = await UploadedFile.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: files });
  } catch (error) {
    next(error);
  }
};
