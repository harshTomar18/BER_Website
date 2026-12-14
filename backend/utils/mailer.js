import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

let cachedTransporter = null;

/**
 * Creates or returns a cached Nodemailer SMTP transporter for Hostinger.
 */
export const getTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  const { host, port, secure, user, pass } = config.smtp;
  if (!host || !user || !pass || pass === 'YOUR_HOSTINGER_EMAIL_PASSWORD') {
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  return cachedTransporter;
};

/**
 * Sends a notification email to the configured team recipients when a new inquiry is submitted.
 */
export const sendLeadNotificationEmail = async (inquiry) => {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('⚠️ [SMTP Notice]: SMTP_PASS is not configured. Skipping lead notification email.');
    return { sent: false, reason: 'SMTP not configured' };
  }

  const recipients = config.smtp.notifyEmails;
  if (!recipients || recipients.length === 0) {
    console.warn('⚠️ [SMTP Notice]: NOTIFY_EMAILS is empty. Skipping lead notification email.');
    return { sent: false, reason: 'No recipients configured' };
  }

  const typeLabel = inquiry.type === 'consultation' ? 'Free Consultation Request' : 'Contact Inquiry';
  const subject = `New ${typeLabel} from ${inquiry.name} - BER Services`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e3e8f2; border-radius: 10px; overflow: hidden; color: #3d4659;">
      <div style="background: #0b1e4a; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">BER Services — New Lead Notification</h2>
        <p style="margin: 6px 0 0; color: #b9c4de; font-size: 13px;">${escapeHtml(typeLabel)}</p>
      </div>
      <div style="padding: 24px; background: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 140px; color: #0b1e4a;">Name:</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #0b1e4a;">Phone:</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.phone)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #0b1e4a;">Email:</td>
            <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(inquiry.email)}" style="color: #1f6feb;">${escapeHtml(inquiry.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #0b1e4a;">Company:</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.company || 'N/A')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #0b1e4a;">Service:</td>
            <td style="padding: 8px 0;">${escapeHtml(inquiry.service || 'General Inquiry')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #0b1e4a; vertical-align: top;">Message:</td>
            <td style="padding: 8px 0; white-space: pre-wrap;">${escapeHtml(inquiry.message || 'No message provided')}</td>
          </tr>
        </table>
      </div>
      <div style="background: #f4f7fc; padding: 14px 24px; font-size: 12px; color: #6b7488; border-top: 1px solid #e3e8f2;">
        Lead ID: ${escapeHtml(inquiry._id)} | Submitted at: ${new Date(inquiry.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
      </div>
    </div>
  `;

  const text = [
    `New ${typeLabel} - BER Services`,
    `Name: ${inquiry.name}`,
    `Phone: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Company: ${inquiry.company || 'N/A'}`,
    `Service: ${inquiry.service || 'General Inquiry'}`,
    `Message: ${inquiry.message || 'No message provided'}`,
    `Lead ID: ${inquiry._id}`,
  ].join('\n');

  const info = await transporter.sendMail({
    from: `"${config.smtp.fromName}" <${config.smtp.fromEmail}>`,
    to: recipients.join(', '),
    replyTo: inquiry.email,
    subject,
    text,
    html,
  });

  console.log(`📧 [SMTP Sent] MessageId: ${info.messageId} | To: ${recipients.join(', ')}`);
  return { sent: true, messageId: info.messageId };
};

/**
 * Verifies SMTP connection credentials (useful for diagnostics).
 */
export const verifySmtpConnection = async () => {
  const transporter = getTransporter();
  if (!transporter) {
    throw new Error('SMTP credentials are not configured (SMTP_PASS missing).');
  }
  await transporter.verify();
  return true;
};
