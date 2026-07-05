const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transport = getTransporter();
    const info = await transport.sendMail({
      from: process.env.SMTP_FROM || 'PrivacyGuard AI <noreply@privacyguard.ai>',
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ''),
    });

    if (!process.env.SMTP_HOST) {
      console.log(`[Email] Queued for ${to}: ${subject}`);
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[Email] Send failed:', error.message);
    return { success: false, error: error.message };
  }
};

const sendPrivacyAlert = async (user, { title, message, severity }) => {
  if (!user?.preferences?.notifications && user?.preferences?.notifications === false) {
    return { skipped: true };
  }

  const severityColors = {
    low: '#22c55e',
    medium: '#eab308',
    high: '#f97316',
    critical: '#ef4444',
  };

  return sendEmail({
    to: user.email,
    subject: `[PrivacyGuard AI] ${title}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:20px;border-radius:8px 8px 0 0;">
          <h2 style="color:white;margin:0;">PrivacyGuard AI Alert</h2>
        </div>
        <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
          <span style="background:${severityColors[severity] || '#6b7280'};color:white;padding:4px 12px;border-radius:12px;font-size:12px;text-transform:uppercase;">${severity}</span>
          <h3 style="margin:16px 0 8px;">${title}</h3>
          <p style="color:#4b5563;line-height:1.6;">${message}</p>
          <p style="color:#9ca3af;font-size:12px;margin-top:20px;">This is an automated privacy notification from PrivacyGuard AI.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendPrivacyAlert };
