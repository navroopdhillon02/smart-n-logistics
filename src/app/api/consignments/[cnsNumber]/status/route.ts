// 📁 FILE LOCATION: src/lib/notifications/notify-consignment.ts
// COMPLETE FILE — replace your entire file with this.
//
// Uses your actual site icons (cart / truck / package-check / home / alert /
// phone paths), ported to email-safe inline SVG:
//   - explicit width/height attributes (className="w-6 h-6" doesn't exist
//     in email — no Tailwind is loaded, so it was rendering at 0 size)
//   - real hex stroke colors instead of currentColor (unreliable inheritance
//     in email clients)
//   - MSO conditional fallback: Outlook desktop (Windows) does not support
//     <svg> at all, so it gets a plain letter-in-circle fallback instead of
//     an empty box. Every other client (Gmail, Apple Mail, Outlook web/Mac,
//     Yahoo) renders the real SVG icon.

import { sendEmail } from '@/lib/notifications/mailer';
import { sendSms } from '@/lib/notifications/sms';

export interface NotifyArgs {
  cnsNumber: string;
  status: string; // whatever string the admin typed, e.g. "In Transit"
  location?: string;
  remarks?: string;
  email?: string;
  phone?: string;
  customerName?: string;

  consignorName?: string;
  fromAddress?: string;
  fromState?: string;
  consigneeName?: string;
  toAddress?: string;
  toState?: string;
  packages?: number;
  actualWeight?: string;
  lorryNo?: string;
  basisOfBooking?: string;
  bookedDate?: Date | string;
}

export interface NotifyResult {
  email: { attempted: boolean; success: boolean; error?: string };
  sms: { attempted: boolean; success: boolean; error?: string };
}

export function buildTrackingUrl(cnsNumber: string): string {
  const base =
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
  return `${base}/track?cns=${encodeURIComponent(cnsNumber)}`;
}

/* ────────────────────────────────────────────────
   Icon path data — same paths as your site icons.
   Rendered via svgIcon() with explicit size + color
   (no className, no currentColor).
──────────────────────────────────────────────── */

const ICON_PATHS: Record<string, string> = {
  cart: `<circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />`,
  truck: `<rect x="1" y="6" width="14" height="11" rx="1" /><path d="M15 9h4l4 4v4h-8z" /><circle cx="6" cy="18.5" r="1.8" /><circle cx="17.5" cy="18.5" r="1.8" />`,
  box: `<path d="M21 10V7a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 7v10a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l1.5-.86" /><path d="M3.29 7 12 12l8.71-5" /><path d="M12 22V12" /><path d="m16 19 2 2 4-4" />`,
  home: `<path d="M3 9.5 12 3l9 6.5" /><path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10" />`,
  alert: `<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><path d="M12 9v4" /><path d="M12 17h.01" />`,
  phone: `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />`,
  pin: `<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />`,
};

/** Builds an email-safe inline SVG: explicit width/height, real hex stroke color. */
function svgIcon(name: keyof typeof ICON_PATHS, size: number, color: string): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${ICON_PATHS[name]}</svg>`;
}

/**
 * Icon cell that renders the real SVG everywhere, but falls back to a plain
 * letter-in-circle for Outlook desktop (Windows), which ignores <svg>
 * entirely. MSO conditional comments split the two versions.
 */
function iconWithOutlookFallback(name: keyof typeof ICON_PATHS, size: number, color: string, fallbackLetter: string): string {
  return `<!--[if mso]>${fallbackLetter}<![endif]--><!--[if !mso]><!-->${svgIcon(name, size, color)}<!--<![endif]-->`;
}

const STEPS: { key: string; label: string; icon: keyof typeof ICON_PATHS; letter: string }[] = [
  { key: 'Booked', label: 'Booked', icon: 'cart', letter: 'B' },
  { key: 'In Transit', label: 'In Transit', icon: 'truck', letter: 'T' },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: 'box', letter: 'O' },
  { key: 'Delivered', label: 'Delivered', icon: 'home', letter: 'D' },
];

const COMPANY_CONTACT = {
  name: 'Smart N Logistics',
  workingAddress: 'Shop No-9, RTO Building, B-Wing, Purnanagar, Chinchwad, Pune – 411019',
  phones: ['+91 7620541167', '+91 9813284560'],
  emails: ['info@smartnlogisticsservice.com', 'smartnlogisticsservice@gmail.com'],
};

function stepIndexFor(status: string): number {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 3;
  if (s.includes('out for')) return 2;
  if (s.includes('transit') || s.includes('delayed') || s.includes('dispatch')) return 1;
  return 0;
}

function statusBadgeColor(status: string) {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return { bg: '#dcfce7', fg: '#166534' };
  if (s.includes('cancel') || s.includes('hold')) return { bg: '#fee2e2', fg: '#991b1b' };
  if (s.includes('delayed')) return { bg: '#fee2e2', fg: '#991b1b' };
  if (s.includes('transit') || s.includes('out for')) return { bg: '#fef3c7', fg: '#92400e' };
  return { bg: '#dbeafe', fg: '#1e40af' };
}

function formatDate(d?: Date | string | null): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function stepTrackerHtml(args: NotifyArgs): string {
  const currentIdx = stepIndexFor(args.status);
  const isDelayed = args.status.toLowerCase().includes('delayed');

  if (isDelayed) {
    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0; background-color:#fee2e2; border-radius:8px;">
        <tr>
          <td style="padding:14px 16px; vertical-align:middle;">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td style="padding-right:10px; vertical-align:middle;">${iconWithOutlookFallback('alert', 20, '#991b1b', '!')}</td>
              <td style="color:#991b1b; font-size:13px; font-weight:bold; vertical-align:middle;">
                This shipment is currently delayed. See tracking history for the latest update.
              </td>
            </tr></table>
          </td>
        </tr>
      </table>`;
  }

  const connectorCells = STEPS.map((_, i) => {
    if (i === 0) return `<td style="width:12.5%;"></td>`;
    const segmentDone = i <= currentIdx;
    return `<td style="width:25%; padding:0 6px;"><div style="height:3px; background-color:${segmentDone ? '#2563eb' : '#e5e7eb'}; border-radius:2px; font-size:1px; line-height:3px;">&nbsp;</div></td>`;
  }).join('') + `<td style="width:12.5%;"></td>`;

  const circleCells = STEPS.map((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;
    const circleBg = done ? '#2563eb' : '#e5e7eb';
    const iconColor = done ? '#ffffff' : '#9ca3af';
    const labelWeight = isCurrent ? 'bold' : 'normal';
    const labelColor = done ? '#1f2937' : '#9ca3af';
    let dateLabel = '—';
    if (i === 0) dateLabel = formatDate(args.bookedDate);
    else if (isCurrent) dateLabel = formatDate(new Date());

    return `
      <td style="text-align:center; vertical-align:top; width:25%;">
        <table role="presentation" width="40" cellpadding="0" cellspacing="0" style="margin:0 auto 8px auto;">
          <tr>
            <td width="40" height="40" align="center" valign="middle" style="background-color:${circleBg}; border-radius:50%;">
              ${iconWithOutlookFallback(step.icon, 18, iconColor, step.letter)}
            </td>
          </tr>
        </table>
        <div style="font-size:12px; font-weight:${labelWeight}; color:${labelColor};">${step.label}</div>
        <div style="font-size:11px; color:#9ca3af; margin-top:2px;">${dateLabel}</div>
      </td>`;
  }).join('');

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 0 0;">
      <tr>${connectorCells}</tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:-28px 0 8px 0;">
      <tr>${circleCells}</tr>
    </table>`;
}

function contactCardHtml(): string {
  const row = (icon: keyof typeof ICON_PATHS, fallbackLetter: string, label: string, lines: string[]) => `
    <tr>
      <td style="padding:14px 0; vertical-align:top; width:36px;">
        <table role="presentation" width="28" cellpadding="0" cellspacing="0">
          <tr>
            <td width="28" height="28" align="center" valign="middle" style="border:1px solid #f59e0b; border-radius:6px;">
              ${iconWithOutlookFallback(icon, 15, '#f59e0b', fallbackLetter)}
            </td>
          </tr>
        </table>
      </td>
      <td style="padding:14px 0 14px 12px; vertical-align:top;">
        <p style="margin:0 0 4px 0; font-size:14px; font-weight:bold; color:#1f2937;">${label}</p>
        ${lines
          .map(
            (l) =>
              `<p style="margin:0; font-size:13px; color:#4b5563; line-height:1.5;">${l}</p>`
          )
          .join('')}
      </td>
    </tr>`;

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb; border-radius:8px; padding:4px 20px;">
      ${row('pin', 'W', 'Working Office', [COMPANY_CONTACT.workingAddress])}
      ${row('phone', 'P', 'Phone', COMPANY_CONTACT.phones)}
      ${row('box', 'E', 'Email', COMPANY_CONTACT.emails)}
    </table>`;
}

function buildEmailHtml(args: NotifyArgs, trackingUrl: string) {
  const badge = statusBadgeColor(args.status);

  return `
<div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; background-color:#ffffff; border:1px solid #e5e7eb; border-radius:12px; overflow:hidden;">

  <div style="background-color:#1f2937; padding:24px; color:#ffffff;">
    <h2 style="margin:0 0 4px 0; font-size:20px;">${COMPANY_CONTACT.name}</h2>
    <p style="margin:0; font-size:13px; color:#9ca3af;">Consignment Update</p>
  </div>

  <div style="padding:24px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <p style="margin:0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">CNS Number</p>
          <p style="margin:2px 0 0 0; font-size:24px; font-weight:bold; color:#1f2937;">${args.cnsNumber}</p>
        </td>
        <td align="right" style="vertical-align:top;">
          <span style="display:inline-block; background-color:${badge.bg}; color:${badge.fg}; padding:6px 14px; border-radius:999px; font-size:13px; font-weight:bold;">
            ${args.status}
          </span>
        </td>
      </tr>
    </table>

    ${stepTrackerHtml(args)}

    <p style="color:#374151; line-height:1.6; margin:20px 0 4px 0;">
      Hi <strong>${args.customerName || 'there'}</strong>,
    </p>
    <p style="color:#374151; line-height:1.6; margin:8px 0 20px 0;">
      Your consignment status has been updated to <strong>${args.status}</strong>${args.location ? ` at ${args.location}` : ''}.
      ${args.remarks ? args.remarks : ''}
    </p>

    ${
      args.consignorName || args.consigneeName
        ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <tr>
        <td style="width:50%; background-color:#f9fafb; padding:14px; border-radius:8px 0 0 8px; vertical-align:top;">
          <p style="margin:0 0 4px 0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">From</p>
          <p style="margin:0; font-weight:bold; color:#1f2937; font-size:14px;">${args.consignorName || '—'}</p>
          <p style="margin:4px 0 0 0; color:#6b7280; font-size:12px; line-height:1.5;">${args.fromAddress || ''}${args.fromState ? `<br/>${args.fromState}` : ''}</p>
        </td>
        <td style="width:50%; background-color:#f9fafb; padding:14px; border-radius:0 8px 8px 0; vertical-align:top; border-left:1px solid #e5e7eb;">
          <p style="margin:0 0 4px 0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">To</p>
          <p style="margin:0; font-weight:bold; color:#1f2937; font-size:14px;">${args.consigneeName || '—'}</p>
          <p style="margin:4px 0 0 0; color:#6b7280; font-size:12px; line-height:1.5;">${args.toAddress || ''}${args.toState ? `<br/>${args.toState}` : ''}</p>
        </td>
      </tr>
    </table>`
        : ''
    }

    ${
      args.packages || args.actualWeight || args.lorryNo || args.basisOfBooking
        ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        ${args.packages ? `<td style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Packages</div><div style="font-weight:bold; color:#1f2937;">${args.packages}</div></td><td style="width:8px;"></td>` : ''}
        ${args.actualWeight ? `<td style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Weight</div><div style="font-weight:bold; color:#1f2937;">${args.actualWeight} kg</div></td><td style="width:8px;"></td>` : ''}
        ${args.lorryNo ? `<td style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Lorry No.</div><div style="font-weight:bold; color:#1f2937;">${args.lorryNo}</div></td><td style="width:8px;"></td>` : ''}
        ${args.basisOfBooking ? `<td style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Booking</div><div style="font-weight:bold; color:#1f2937;">${args.basisOfBooking}</div></td>` : ''}
      </tr>
    </table>`
        : ''
    }

    <div style="text-align:center; margin:24px 0 8px 0;">
      <a href="${trackingUrl}"
         style="display:inline-block; background-color:#2563eb; color:#ffffff; text-decoration:none; padding:13px 32px; border-radius:8px; font-weight:bold; font-size:15px;">
        View Full Tracking Details
      </a>
    </div>

    <div style="margin-top:20px;">
      ${contactCardHtml()}
    </div>
  </div>
</div>`.trim();
}

function buildSmsText(args: NotifyArgs, trackingUrl: string) {
  return `Smart N Logistics: Consignment ${args.cnsNumber} is now "${args.status}". Track: ${trackingUrl}`;
}

export async function notifyConsignmentUpdate(args: NotifyArgs): Promise<NotifyResult> {
  const trackingUrl = buildTrackingUrl(args.cnsNumber);

  const result: NotifyResult = {
    email: { attempted: false, success: false },
    sms: { attempted: false, success: false },
  };

  if (args.email) {
    result.email.attempted = true;
    try {
      await sendEmail({
        to: args.email,
        subject: `Consignment ${args.cnsNumber} — ${args.status}`,
        html: buildEmailHtml(args, trackingUrl),
        text: `Your consignment ${args.cnsNumber} is now "${args.status}". Track: ${trackingUrl}`,
      });
      result.email.success = true;
    } catch (err: any) {
      result.email.error = err?.message || 'Unknown email error';
      console.error(`[notify] Email failed for ${args.cnsNumber}:`, result.email.error);
    }
  }

  if (args.phone) {
    result.sms.attempted = true;
    const smsRes = await sendSms(args.phone, buildSmsText(args, trackingUrl));
    result.sms.success = smsRes.success;
    if (!smsRes.success) {
      result.sms.error = smsRes.error;
      console.error(`[notify] SMS failed for ${args.cnsNumber}:`, smsRes.error);
    }
  }

  return result;
}