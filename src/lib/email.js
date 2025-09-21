import nodemailer from 'nodemailer';

let cached = global._mailer;
if (!cached) cached = global._mailer = { transporter: null };

export function getTransporter() {
  if (cached.transporter) return cached.transporter;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  cached.transporter = transporter;
  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const transporter = getTransporter();
  return transporter.sendMail({
    from: process.env.EMAIL_FROM || 'BloomBuddy <no-reply@bloombuddy.local>',
    to, subject, html, text,
  });
}
