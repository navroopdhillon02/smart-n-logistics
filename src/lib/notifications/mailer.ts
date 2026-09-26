// 📁 FILE LOCATION: src/lib/notifications/mailer.ts
// (NEW file — sits alongside src/lib/mongodb.ts, src/lib/auth.ts)

import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.titan.email',
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE !== 'false',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  pool: true,
  maxConnections: 3,
  // Without these, a blocked port or unreachable host can hang indefinitely.
  // These cap it so a bad SMTP connection fails fast instead of hanging.
  connectionTimeout: 10_000, // time to establish the TCP connection
  greetingTimeout: 10_000,   // time to wait for the server's initial greeting
  socketTimeout: 15_000,     // time to wait for any response once connected
});

export const MAIL_FROM = `"Smart N Logistics" <${process.env.EMAIL_USER}>`;

export interface SendEmailArgs {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailArgs) {
  return transporter.sendMail({ from: MAIL_FROM, to, subject, html, text });
}