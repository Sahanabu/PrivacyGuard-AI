const { validationResult } = require('express-validator');
const Consent = require('../models/Consent');
const { createAuditLog } = require('../middleware/logger.middleware');
const { alertConsentWithdrawn } = require('../services/alerts/alert.service');

exports.grantConsent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { dataTypes, purpose, aiProcessing, aiProviders, dataRetention, retentionPeriod, dataSharing, processingLocation, policyAgreed, scope } = req.body;

    const retentionMap = { '24h': 1, '7d': 7, '30d': 30, '90d': 90 };
    const days = retentionMap[retentionPeriod] || 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const consent = await Consent.create({
      userId: req.user._id,
      dataTypes,
      purpose,
      aiProcessing: aiProcessing || false,
      aiProviders: aiProviders || [],
      dataRetention: dataRetention || `${days} days`,
      retentionPeriod: retentionPeriod || '30d',
      dataSharing: dataSharing || false,
      processingLocation: processingLocation || 'org_server',
      policyAgreed: policyAgreed || false,
      scope: scope || 'partial',
      expiresAt,
      status: 'active',
      history: [{ action: 'granted', details: `Consent granted for: ${dataTypes.join(', ')}` }],
    });

    await createAuditLog({
      userId: req.user._id,
      action: 'consent_grant',
      resourceId: consent._id.toString(),
      details: { dataTypes, purpose },
    });

    res.status(201).json({ success: true, data: consent });
  } catch (error) {
    next(error);
  }
};

exports.withdrawConsent = async (req, res, next) => {
  try {
    const consent = await Consent.findOne({ _id: req.params.id, userId: req.user._id });
    if (!consent) {
      return res.status(404).json({ success: false, message: 'Consent not found' });
    }

    consent.status = 'withdrawn';
    consent.withdrawnAt = new Date();
    consent.history.push({ action: 'withdrawn', details: 'Consent withdrawn by user' });
    await consent.save();

    await createAuditLog({
      userId: req.user._id,
      action: 'consent_withdraw',
      resourceId: consent._id.toString(),
    });

    await alertConsentWithdrawn(req.user._id, consent.dataTypes).catch(() => {});

    res.json({ success: true, data: consent });
  } catch (error) {
    next(error);
  }
};

exports.getConsents = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const consents = await Consent.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: consents });
  } catch (error) {
    next(error);
  }
};

exports.getConsentHistory = async (req, res, next) => {
  try {
    const consents = await Consent.find({ userId: req.user._id })
      .select('history dataTypes purpose status createdAt withdrawnAt')
      .sort({ createdAt: -1 });

    const history = consents.flatMap((c) =>
      c.history.map((h) => ({
        ...h.toObject(),
        consentId: c._id,
        dataTypes: c.dataTypes,
        purpose: c.purpose,
        currentStatus: c.status,
      }))
    );

    res.json({ success: true, data: history.sort((a, b) => b.timestamp - a.timestamp) });
  } catch (error) {
    next(error);
  }
};

exports.updateConsent = async (req, res, next) => {
  try {
    const consent = await Consent.findOne({ _id: req.params.id, userId: req.user._id });
    if (!consent) {
      return res.status(404).json({ success: false, message: 'Consent not found' });
    }

    const { dataTypes, purpose, aiProcessing, scope } = req.body;
    if (dataTypes) consent.dataTypes = dataTypes;
    if (purpose) consent.purpose = purpose;
    if (aiProcessing !== undefined) consent.aiProcessing = aiProcessing;
    if (scope) consent.scope = scope;

    consent.history.push({ action: 'modified', details: 'Consent preferences updated' });
    await consent.save();

    res.json({ success: true, data: consent });
  } catch (error) {
    next(error);
  }
};
