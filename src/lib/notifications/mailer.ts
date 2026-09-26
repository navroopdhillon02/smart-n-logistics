// 📁 FILE LOCATION: src/lib/notifications/mailer.ts
// COMPLETE FILE — replace your entire file with this.
//
// Switched from nodemailer/SMTP (Titan) to Resend's HTTP API.
//
// WHY: raw SMTP (port 465/587) frequently times out or gets silently
// dropped when the connection originates from a serverless platform like
// Vercel — most mail providers apply strict IP-reputation filtering against
// shared cloud IP ranges, since spammers abuse serverless platforms this
// exact way. Switching ports didn't fix it because the problem isn't the
// port — it's the SMTP protocol itself being blocked/throttled from this
// kind of IP. An HTTPS API call (port 443) is never blocked this way, which
// is why Resend (and providers like it — Postmark, SendGrid, etc.) is the
// standard fix for "email doesn't send from Vercel/serverless".
//
// SETUP REQUIRED before this works:
//   1. npm install resend
//   2. Sign up at resend.com, verify your sending domain (adds a couple
//      DNS records at your registrar, same idea as the Vercel domain setup)
//   3. Add RESEND_API_KEY to Vercel → Settings → Environment Variables,
//      then redeploy
//   4. Update MAIL_FROM below to an address on your verified domain

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Must be an address on the domain you verified in Resend.
export const MAIL_FROM = 'Smart N Logistics Service <info@smartnlogisticsservice.com>';

export interface SendEmailArgs {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailArgs) {
  const { data, error } = await resend.emails.send({
    from: MAIL_FROM,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(error.message || 'Resend API error');
  }

  return data;
}