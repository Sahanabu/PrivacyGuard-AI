const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const jwtConfig = require('../config/jwt');
const { createAuditLog } = require('../middleware/logger.middleware');

const generateToken = (id) => jwt.sign({ id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, organization } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, organization });
    const token = generateToken(user._id);

    await createAuditLog({
      userId: user._id,
      action: 'register',
      resource: '/api/auth/register',
      status: 'success',
    });

    res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password, mfaToken } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated' });
    }

    if (user.mfaEnabled) {
      if (!mfaToken) {
        return res.status(200).json({ success: true, mfaRequired: true });
      }
      const verified = speakeasy.totp.verify({
        secret: user.mfaSecret,
        encoding: 'base32',
        token: mfaToken,
        window: 1,
      });
      if (!verified) {
        return res.status(401).json({ success: false, message: 'Invalid MFA token' });
      }
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    await createAuditLog({
      userId: user._id,
      action: 'login',
      resource: '/api/auth/login',
      ipAddress: req.ip,
      status: 'success',
    });

    res.json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, organization, preferences } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, organization, preferences },
      { new: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.setupMFA = async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `PrivacyGuard AI (${req.user.email})`,
    });

    await User.findByIdAndUpdate(req.user._id, { mfaSecret: secret.base32 });

    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      success: true,
      data: { secret: secret.base32, qrCode },
    });
  } catch (error) {
    next(error);
  }
};

exports.enableMFA = async (req, res, next) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user._id);

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    user.mfaEnabled = true;
    await user.save();

    await createAuditLog({ userId: user._id, action: 'mfa_enable', status: 'success' });

    res.json({ success: true, message: 'MFA enabled successfully' });
  } catch (error) {
    next(error);
  }
};
