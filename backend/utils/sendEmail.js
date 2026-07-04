const nodemailer = require('nodemailer');

// Placeholder strings that indicate SMTP is not actually configured
const PLACEHOLDER_VALUES = [
  'your_smtp_user',
  'your_smtp_password',
  'your_smtp_host',
  'your_gmail_address',
  'your_16_char_app_password',
];

const isPlaceholder = (value) =>
  !value || PLACEHOLDER_VALUES.some((p) => value.includes(p));

const sendEmail = async (options) => {
  const smtpConfigured =
    process.env.EMAIL_HOST &&
    process.env.EMAIL_PORT &&
    process.env.EMAIL_USER &&
    process.env.EMAIL_PASS &&
    !isPlaceholder(process.env.EMAIL_HOST) &&
    !isPlaceholder(process.env.EMAIL_USER) &&
    !isPlaceholder(process.env.EMAIL_PASS);

  if (smtpConfigured) {
    // Real SMTP — attempt to send the email
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT, 10),
      secure: process.env.EMAIL_SECURE === 'true' || process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const message = {
      from: `${process.env.EMAIL_FROM || 'noreply@jobboard.com'}`,
      to: options.email,
      subject: options.subject,
      html: options.html || `<pre>${options.message}</pre>`,
    };

    const info = await transporter.sendMail(message);
    console.log(`Email sent: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } else {
    // Development fallback — log to console instead of failing
    console.log('\n========================================');
    console.log('  EMAIL NOTIFICATION (SMTP not configured)');
    console.log('========================================');
    console.log(`To:      ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message:\n${options.message}`);
    if (options.resetUrl) {
      console.log(`\nReset URL: ${options.resetUrl}`);
    }
    console.log('========================================\n');
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }
};

module.exports = sendEmail;
