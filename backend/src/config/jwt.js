module.exports = {
  secret: process.env.JWT_SECRET || 'fallback-secret-change-me',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
