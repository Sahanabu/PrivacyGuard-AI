const User = require('../models/User');
const AIRequest = require('../models/AIRequest');
const AuditLog = require('../models/AuditLog');
const Scan = require('../models/Scan');
const Compliance = require('../models/Compliance');
const PrivacyScore = require('../models/PrivacyScore');
const { createAuditLog } = require('../middleware/logger.middleware');

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password -mfaSecret').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password -mfaSecret');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await createAuditLog({
      userId: req.user._id,
      action: 'admin_action',
      resourceId: user._id.toString(),
      details: { action: 'role_update', newRole: role },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.getSystemStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalScans,
      totalAIRequests,
      blockedRequests,
      totalAuditLogs,
      complianceReports,
    ] = await Promise.all([
      User.countDocuments(),
      Scan.countDocuments(),
      AIRequest.countDocuments(),
      AIRequest.countDocuments({ status: 'blocked' }),
      AuditLog.countDocuments(),
      Compliance.countDocuments(),
    ]);

    const avgScores = await PrivacyScore.aggregate([
      {
        $group: {
          _id: null,
          avgPrivacy: { $avg: '$privacyScore' },
          avgTrust: { $avg: '$aiTrustScore' },
          avgCompliance: { $avg: '$complianceScore' },
        },
      },
    ]);

    const recentActivity = await AuditLog.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalScans,
        totalAIRequests,
        blockedRequests,
        totalAuditLogs,
        complianceReports,
        averages: avgScores[0] || { avgPrivacy: 0, avgTrust: 0, avgCompliance: 0 },
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllAIRequests = async (req, res, next) => {
  try {
    const requests = await AIRequest.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const scanTrend = await Scan.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          avgScore: { $avg: '$privacyScore' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const riskByLevel = await Scan.aggregate([
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
    ]);

    const complianceByFramework = await Compliance.aggregate([
      { $group: { _id: '$framework', avgScore: { $avg: '$score' }, count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: { scanTrend, riskByLevel, complianceByFramework },
    });
  } catch (error) {
    next(error);
  }
};
