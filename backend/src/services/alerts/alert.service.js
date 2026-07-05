const Notification = require('../../models/Notification');
const User = require('../../models/User');
const { sendPrivacyAlert } = require('../email/email.service');

let io = null;

const setSocketIO = (socketInstance) => {
  io = socketInstance;
};

const createAlert = async (userId, { type, title, message, severity = 'medium', metadata = {} }) => {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    severity,
    metadata,
  });

  if (io) {
    io.to(`user:${userId}`).emit('privacy_alert', {
      id: notification._id,
      type,
      title,
      message,
      severity,
      createdAt: notification.createdAt,
    });
  }

  const user = await User.findById(userId);
  if (user && user.preferences?.notifications !== false) {
    await sendPrivacyAlert(user, { title, message, severity });
  }

  return notification;
};

const alertHighRiskScan = async (userId, scan) => {
  if (!['high', 'critical'].includes(scan.riskLevel)) return null;

  return createAlert(userId, {
    type: 'risk_alert',
    title: `${scan.riskLevel.toUpperCase()} Privacy Risk Detected`,
    message: `Scan found ${scan.sensitiveItems.length} sensitive items classified as ${scan.classification.replace('_', ' ')}. Privacy score: ${scan.privacyScore}%.`,
    severity: scan.riskLevel === 'critical' ? 'critical' : 'high',
    metadata: { scanId: scan._id, riskLevel: scan.riskLevel },
  });
};

const alertBlockedAI = async (userId, reason) => {
  return createAlert(userId, {
    type: 'ai_blocked',
    title: 'AI Request Blocked',
    message: reason || 'An AI request was blocked by the Safety Gateway due to privacy risk.',
    severity: 'high',
  });
};

const alertConsentWithdrawn = async (userId, dataTypes) => {
  return createAlert(userId, {
    type: 'consent',
    title: 'Consent Withdrawn',
    message: `Consent withdrawn for: ${dataTypes.join(', ')}. AI processing for these data types is now blocked.`,
    severity: 'medium',
  });
};

const alertComplianceIssue = async (userId, framework, score) => {
  if (score >= 80) return null;

  return createAlert(userId, {
    type: 'compliance',
    title: `${framework.toUpperCase()} Compliance Gap`,
    message: `Your ${framework.toUpperCase()} compliance score is ${score}%. Review findings and apply recommended controls.`,
    severity: score < 50 ? 'high' : 'medium',
    metadata: { framework, score },
  });
};

module.exports = {
  setSocketIO,
  createAlert,
  alertHighRiskScan,
  alertBlockedAI,
  alertConsentWithdrawn,
  alertComplianceIssue,
};
