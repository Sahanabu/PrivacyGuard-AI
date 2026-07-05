const AuditLog = require('../models/AuditLog');

const createAuditLog = async (data) => {
  try {
    await AuditLog.create(data);
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

const auditLogger = (action, getDetails) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      createAuditLog({
        userId: req.user?._id,
        action,
        resource: req.originalUrl,
        resourceId: req.params?.id || '',
        details: getDetails ? getDetails(req, body) : { method: req.method },
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent'] || '',
        status: body?.success !== false ? 'success' : 'failure',
      });
      return originalJson(body);
    };
    next();
  };
};

module.exports = { createAuditLog, auditLogger };
