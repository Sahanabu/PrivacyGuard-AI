const { processAIGateway } = require('../services/ai/chatbot.service');
const PrivacyScore = require('../models/PrivacyScore');
const Scan = require('../models/Scan');
const AIRequest = require('../models/AIRequest');
const AuditLog = require('../models/AuditLog');
const Consent = require('../models/Consent');
const Compliance = require('../models/Compliance');
const { createAuditLog } = require('../middleware/logger.middleware');
const { alertBlockedAI } = require('../services/alerts/alert.service');

exports.chat = async (req, res, next) => {
  try {
    const { message, scanId } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const result = await processAIGateway(req.user._id, message, scanId);

    await createAuditLog({
      userId: req.user._id,
      action: 'ai_request',
      details: { blocked: result.blocked, riskLevel: result.request?.riskLevel },
    });

    if (result.blocked) {
      await alertBlockedAI(req.user._id, result.reason).catch(() => {});

      return res.status(403).json({
        success: false,
        blocked: true,
        message: result.reason,
        data: result.request,
      });
    }

    res.json({
      success: true,
      data: {
        response: result.response,
        piiRemoved: result.piiRemoved,
        riskLevel: result.riskLevel,
        sanitizedPrompt: result.sanitizedPrompt,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    let scores = await PrivacyScore.findOne({ userId });
    if (!scores) {
      scores = await PrivacyScore.create({ userId });
    }

    const recentScans = await Scan.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('classification privacyScore riskLevel sensitiveItems recommendations anonymizedText originalText createdAt');

    const recentAIRequests = await AIRequest.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('status riskLevel piiRemoved createdAt provider consentVerified blockedReason');

    const activeConsents = await Consent.countDocuments({ userId, status: 'active' });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activityTrend = await AuditLog.aggregate([
      { $match: { userId, createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const riskDistribution = await Scan.aggregate([
      { $match: { userId } },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
    ]);

    // AI request stats
    const allAIRequests = await AIRequest.find({ userId }).select('status');
    const aiBlocked = allAIRequests.filter((r) => r.status === 'blocked').length;
    const aiProtected = allAIRequests.filter((r) => r.status === 'completed').length;

    // Detected PII types from all scans
    const allScans = await Scan.find({ userId }).select('sensitiveItems');
    const piiTypeCounts = {};
    allScans.forEach((scan) => {
      scan.sensitiveItems.forEach((item) => {
        piiTypeCounts[item.type] = (piiTypeCounts[item.type] || 0) + 1;
      });
    });
    const detectedPiiTypes = Object.entries(piiTypeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count }));

    // Compliance status
    const complianceStatus = await Compliance.aggregate([
      { $match: { userId } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$framework', status: { $first: '$status' }, score: { $first: '$score' } } },
    ]);

    // Latest scan for before/after
    const latestScan = recentScans[0] || null;

    // Recommendations from recent scans
    const recommendations = [...new Set(
      recentScans.flatMap((s) => s.recommendations || [])
    )].slice(0, 5);

    // Privacy score reasons with confidence
    const privacyIssues = [];
    if (detectedPiiTypes.some((p) => p.type === 'aadhaar')) privacyIssues.push({ issue: 'Aadhaar Number detected', reason: 'Found in uploaded documents — highly confidential field', weight: 40 });
    if (detectedPiiTypes.some((p) => p.type === 'pan')) privacyIssues.push({ issue: 'PAN Card detected', reason: 'Tax identifier found — requires encryption before AI processing', weight: 35 });
    if (detectedPiiTypes.some((p) => p.type === 'phone')) privacyIssues.push({ issue: 'Phone number exposed', reason: 'Personal contact data detected without masking', weight: 20 });
    if (detectedPiiTypes.some((p) => p.type === 'email')) privacyIssues.push({ issue: 'Email address found', reason: 'Email detected — consent verification required', weight: 15 });
    if (activeConsents === 0) privacyIssues.push({ issue: 'No active consent records', reason: 'AI processing blocked until consent is granted', weight: 20 });
    if (scores.encryptionStatus < 80) privacyIssues.push({ issue: 'Encryption not fully applied', reason: `Only ${scores.encryptionStatus}% of confidential fields are encrypted`, weight: 20 });
    if (scores.consentCoverage < 80) privacyIssues.push({ issue: 'Consent partially missing', reason: `Consent coverage is ${scores.consentCoverage}% — below the 80% threshold`, weight: 20 });

    // PII confidence scores from scan items
    const piiConfidence = {};
    allScans.forEach((scan) => {
      scan.sensitiveItems.forEach((item) => {
        if (!piiConfidence[item.type] || item.confidence > piiConfidence[item.type]) {
          piiConfidence[item.type] = item.confidence;
        }
      });
    });

    // Org stats
    const User = require('../models/User');
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalScansCount = await Scan.countDocuments({ userId });
    const highRiskScans = await Scan.countDocuments({ userId, riskLevel: { $in: ['high', 'critical'] } });

    // Critical alerts
    const alerts = [];
    if (highRiskScans > 0) alerts.push({ type: 'danger', message: `${highRiskScans} High Risk Document${highRiskScans > 1 ? 's' : ''}` });
    if (activeConsents === 0) alerts.push({ type: 'warning', message: 'Missing Consent Records' });
    const unencryptedCount = allScans.reduce((sum, s) => sum + s.sensitiveItems.filter((i) => i.classification === 'highly_confidential').length, 0);
    if (unencryptedCount > 0) alerts.push({ type: 'warning', message: `${unencryptedCount} Unencrypted Confidential Field${unencryptedCount > 1 ? 's' : ''}` });
    if (aiBlocked > 0) alerts.push({ type: 'info', message: `${aiBlocked} AI Request${aiBlocked > 1 ? 's' : ''} Blocked` });

    // Score formula breakdown
    const scoreFormula = {
      sensitiveFields: Math.max(0, 100 - (scores.sensitiveDataCount || 0) * 5),
      encryption: scores.encryptionStatus || 0,
      consent: scores.consentCoverage || 0,
      compliance: scores.complianceScore || 0,
    };

    res.json({
      success: true,
      data: {
        scores,
        recentScans,
        recentAIRequests,
        activeConsents,
        activityTrend,
        riskDistribution,
        aiBlocked,
        aiProtected,
        detectedPiiTypes,
        complianceStatus,
        latestScan,
        recommendations,
        privacyIssues,
        piiConfidence,
        orgStats: { totalUsers, totalScans: totalScansCount, highRiskScans, complianceScore: scores.complianceScore || 0 },
        alerts,
        scoreFormula,
      },
    });
  } catch (error) {
    next(error);
  }
};
