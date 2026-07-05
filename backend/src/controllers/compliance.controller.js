const { validationResult } = require('express-validator');
const Compliance = require('../models/Compliance');
const Scan = require('../models/Scan');
const Consent = require('../models/Consent');
const { runComplianceCheck, runAllComplianceChecks } = require('../services/compliance/complianceEngine');
const { alertComplianceIssue } = require('../services/alerts/alert.service');

const buildContext = async (userId, scanId) => {
  let scan = null;
  if (scanId) {
    scan = await Scan.findOne({ _id: scanId, userId });
  } else {
    scan = await Scan.findOne({ userId }).sort({ createdAt: -1 });
  }

  const consents = await Consent.find({ userId, status: 'active' });
  const consentCoverage = consents.length ? 85 : 20;

  const sensitiveCount = scan?.sensitiveItems?.length || 0;
  const encryptedCount = scan?.sensitiveItems?.filter(
    (s) => s.classification === 'highly_confidential'
  ).length || 0;
  const encryptionRate = sensitiveCount
    ? Math.round((encryptedCount / sensitiveCount) * 100)
    : 50;

  return {
    consentCoverage,
    sensitiveCount,
    encryptionRate,
    hasRetentionPolicy: consents.some((c) => c.dataRetention),
    hasClassification: !!scan?.classification,
    hasRBAC: true,
    hasAuditLogs: true,
  };
};

exports.checkCompliance = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { framework, scanId } = req.body;
    const context = await buildContext(req.user._id, scanId);
    const result = runComplianceCheck(framework, context);

    const compliance = await Compliance.create({
      userId: req.user._id,
      scanId: scanId || undefined,
      framework,
      score: result.score,
      status: result.status,
      findings: result.findings,
      report: JSON.stringify(result, null, 2),
    });

    await alertComplianceIssue(req.user._id, framework, result.score).catch(() => {});

    res.status(201).json({ success: true, data: { ...result, _id: compliance._id, id: compliance._id } });
  } catch (error) {
    next(error);
  }
};

exports.checkAllCompliance = async (req, res, next) => {
  try {
    const context = await buildContext(req.user._id, req.query.scanId);
    const results = runAllComplianceChecks(context);

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

exports.getComplianceReports = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.framework) filter.framework = req.query.framework;

    const reports = await Compliance.find(filter).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

exports.getComplianceById = async (req, res, next) => {
  try {
    const report = await Compliance.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};
