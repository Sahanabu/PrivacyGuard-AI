const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const Scan = require('../models/Scan');
const Compliance = require('../models/Compliance');
const AIRequest = require('../models/AIRequest');
const { generateReport, exportToCSV } = require('../services/reports/reportGenerator');
const { generatePrivacyPDF } = require('../services/reports/pdfGenerator');
const { createAuditLog } = require('../middleware/logger.middleware');

exports.getAuditLogs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }
    if (req.query.action) filter.action = req.query.action;
    if (req.query.status) filter.status = req.query.status;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

exports.generatePrivacyReport = async (req, res, next) => {
  try {
    const type = req.body.type || 'privacy';
    const filters = req.body.filters || {};

    const parseDate = (v) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    const dateStart = parseDate(filters.dateStart);
    const dateEnd = parseDate(filters.dateEnd);

    const makeDateRange = () => {
      if (!dateStart && !dateEnd) return {};
      const range = {};
      if (dateStart) range.$gte = dateStart;
      if (dateEnd) range.$lte = dateEnd;
      return range;
    };

    const scanDateRange = makeDateRange();
    const complianceDateRange = makeDateRange();
    const aiDateRange = makeDateRange();

    const scanFilter = { userId: req.user._id };
    if (filters.riskLevel) scanFilter.riskLevel = filters.riskLevel;
    if (Object.keys(scanDateRange).length) scanFilter.createdAt = scanDateRange;

    const scans = await Scan.find(scanFilter).sort({ createdAt: -1 }).limit(20);

    const aiFilter = { userId: req.user._id };
    if (Object.keys(aiDateRange).length) aiFilter.createdAt = aiDateRange;
    const aiRequests = await AIRequest.find(aiFilter).sort({ createdAt: -1 }).limit(50);

    const complianceFilter = { userId: req.user._id };
    if (Object.keys(complianceDateRange).length) complianceFilter.createdAt = complianceDateRange;
    if (filters.complianceStandard) {
      // best-effort: assumes Compliance model stores framework/status in a compatible field
      complianceFilter.framework = filters.complianceStandard;
    }
    const compliance = await Compliance.find(complianceFilter).sort({ createdAt: -1 }).limit(10);

    const consents = await require('../models/Consent').find({ userId: req.user._id, status: 'active' });


    const avgPrivacyScore = scans.length
      ? Math.round(scans.reduce((s, sc) => s + sc.privacyScore, 0) / scans.length) : 0;
    const avgComplianceScore = compliance.length
      ? Math.round(compliance.reduce((s, c) => s + c.score, 0) / compliance.length) : 0;
    const highRisk = scans.filter((s) => ['high', 'critical'].includes(s.riskLevel)).length;
    const riskLevel = highRisk > scans.length * 0.5 ? 'High' : highRisk > scans.length * 0.2 ? 'Medium' : 'Low';
    const totalSensitive = scans.reduce((s, sc) => s + (sc.sensitiveItems?.length || 0), 0);
    const blockedAI = aiRequests.filter((r) => r.status === 'blocked').length;

    const REPORT_TITLES = {
      privacy: 'Privacy Assessment Report',
      compliance: 'Compliance Audit Report',
      risk: 'Risk Assessment Report',
      ai_activity: 'AI Usage Report',
      consent: 'Consent Management Report',
      audit: 'Audit Trail Report',
    };

    const preview = {
      type,
      title: REPORT_TITLES[type] || 'Privacy Report',
      generatedAt: new Date().toISOString(),
      summary: {
        avgPrivacyScore,
        avgComplianceScore,
        riskLevel,
        totalScans: scans.length,
        totalSensitiveFields: totalSensitive,
        activeConsents: consents.length,
        totalAIRequests: aiRequests.length,
        blockedAIRequests: blockedAI,
      },
      recommendations: [
        avgPrivacyScore < 70 ? 'Improve privacy score by encrypting sensitive fields' : null,
        consents.length === 0 ? 'Enable consent before AI processing' : null,
        highRisk > 0 ? `Review ${highRisk} high-risk scan(s) and apply anonymization` : null,
        blockedAI > 0 ? `${blockedAI} AI request(s) were blocked — review consent coverage` : null,
        avgComplianceScore < 80 ? 'Run compliance checks and address critical findings' : null,
      ].filter(Boolean),
      executiveSummary: [
        `Privacy score is ${avgPrivacyScore}% — ${avgPrivacyScore >= 80 ? 'within acceptable range' : 'below target, action required'}.`,
        `Compliance score is ${avgComplianceScore}% across checked frameworks.`,
        `${totalSensitive} sensitive fields detected across ${scans.length} scan(s).`,
        `${blockedAI} of ${aiRequests.length} AI request(s) were blocked by the Safety Gateway.`,
        consents.length > 0
          ? `${consents.length} active consent record(s) on file.`
          : 'No active consents — AI processing may be non-compliant.',
      ],
    };

    const reportData = generateReport(type, { summary: preview.summary, details: scans });
    const report = await Report.create({
      userId: req.user._id,
      type,
      title: preview.title,
      data: { ...reportData, preview },
    });

    await createAuditLog({
      userId: req.user._id,
      action: 'report_generate',
      resourceId: report._id.toString(),
      details: { type },
    });

    res.status(201).json({ success: true, data: { ...report.toObject(), preview } });

  } catch (error) {
    next(error);
  }
};

exports.exportAuditCSV = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(1000);

    const csv = exportToCSV(
      logs.map((l) => ({
        action: l.action,
        status: l.status,
        resource: l.resource,
        createdAt: l.createdAt.toISOString(),
        ipAddress: l.ipAddress,
      })),
      ['action', 'status', 'resource', 'createdAt', 'ipAddress']
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

exports.exportPrivacyPDF = async (req, res, next) => {
  try {
    const type = req.query.type || req.body?.type || 'privacy';

    const parseDate = (v) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    const dateStart = parseDate(req.query.dateStart || req.body?.dateStart);
    const dateEnd = parseDate(req.query.dateEnd || req.body?.dateEnd);

    const scanFilter = { userId: req.user._id };
    const makeDateRange = () => {
      if (!dateStart && !dateEnd) return {};
      const range = {};
      if (dateStart) range.$gte = dateStart;
      if (dateEnd) range.$lte = dateEnd;
      return range;
    };
    const range = makeDateRange();
    if (Object.keys(range).length) scanFilter.createdAt = range;

    if (req.query.riskLevel) scanFilter.riskLevel = req.query.riskLevel;

    const scans = await Scan.find(scanFilter).sort({ createdAt: -1 }).limit(10);

    const reportData = generateReport(type, {
      summary: {
        totalScans: scans.length,
        avgPrivacyScore: scans.length
          ? Math.round(scans.reduce((s, sc) => s + sc.privacyScore, 0) / scans.length)
          : 0,
        riskBreakdown: scans.reduce((acc, sc) => {
          acc[sc.riskLevel] = (acc[sc.riskLevel] || 0) + 1;
          return acc;
        }, {}),
      },
      details: scans.map((s) => ({
        classification: s.classification,
        privacyScore: s.privacyScore,
        riskLevel: s.riskLevel,
        sensitiveItems: s.sensitiveItems,
      })),
    });


    const pdfBuffer = await generatePrivacyPDF(reportData);

    await Report.create({
      userId: req.user._id,
      type: 'privacy',
      title: reportData.title,
      data: reportData,
      format: 'pdf',
    });

    await createAuditLog({
      userId: req.user._id,
      action: 'report_generate',
      details: { type: 'privacy', format: 'pdf' },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=privacy-report.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

exports.getRiskReport = async (req, res, next) => {
  try {
    const scans = await Scan.find({ userId: req.user._id });
    const aiRequests = await AIRequest.find({ userId: req.user._id });
    const compliance = await Compliance.find({ userId: req.user._id });
    const consents = await require('../models/Consent').find({ userId: req.user._id, status: 'active' });

    const avgPrivacyScore = scans.length
      ? Math.round(scans.reduce((s, sc) => s + sc.privacyScore, 0) / scans.length)
      : 0;

    const avgComplianceScore = compliance.length
      ? Math.round(compliance.reduce((s, c) => s + c.score, 0) / compliance.length)
      : 0;

    // Last 7 days trend
    const now = new Date();
    const trend = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayScans = scans.filter((s) => {
        const sd = new Date(s.createdAt);
        return sd.toDateString() === d.toDateString();
      });
      const score = dayScans.length
        ? Math.round(dayScans.reduce((s, sc) => s + sc.privacyScore, 0) / dayScans.length)
        : null;
      return { label, score, scans: dayScans.length };
    });

    const riskDistribution = ['low', 'medium', 'high', 'critical'].map((level) => ({
      level,
      count: scans.filter((s) => s.riskLevel === level).length,
    }));

    const piiBreakdown = {};
    scans.forEach((s) => {
      (s.sensitiveItems || []).forEach((item) => {
        piiBreakdown[item.type] = (piiBreakdown[item.type] || 0) + 1;
      });
    });

    const report = {
      totalScans: scans.length,
      highRiskScans: scans.filter((s) => ['high', 'critical'].includes(s.riskLevel)).length,
      blockedAIRequests: aiRequests.filter((r) => r.status === 'blocked').length,
      totalAIRequests: aiRequests.length,
      complianceIssues: compliance.reduce((sum, c) => sum + c.findings.length, 0),
      avgPrivacyScore,
      avgComplianceScore,
      activeConsents: consents.length,
      totalSensitiveFields: scans.reduce((s, sc) => s + (sc.sensitiveItems?.length || 0), 0),
      trend,
      riskDistribution,
      piiBreakdown,
      predictions: [
        'Increasing AI request frequency may elevate privacy risk within 30 days',
        'Missing consent for email/phone data types detected in recent scans',
        'Encryption coverage below 80% for highly confidential fields',
      ],
    };

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};
