// 📁 FILE LOCATION: src/lib/notifications/notify-consignment.ts
// COMPLETE FILE — replace your entire file with this.
//
// ICONS: hosted PNG files referenced via <img src="...">, the one format
// every email client renders consistently (Gmail strips inline SVG, Outlook
// desktop has no SVG support).
//
// SETUP REQUIRED: place these PNGs in your Next.js project at:
//   public/icons/cart-white.png    public/icons/cart-gray.png
//   public/icons/truck-white.png   public/icons/truck-gray.png
//   public/icons/box-white.png     public/icons/box-gray.png
//   public/icons/home-white.png    public/icons/home-gray.png
//   public/icons/alert-red.png     public/icons/alert-red-badge.png
//   public/icons/pin-orange.png
//   public/icons/phone-orange.png
//   public/icons/mail-orange.png
//   public/icons/cart-blue.png     public/icons/truck-amber.png
//   public/icons/box-amber.png     public/icons/home-green.png
// They are served at ${NEXT_PUBLIC_BASE_URL}/icons/<name>.png. Set that env
// var to your real deployed domain in production, e.g.
// https://smartnlogisticsservice.com — a localhost value silently breaks
// every image and the tracking link once the email leaves your machine.
//
// ICON PNG TIP: export each PNG square (e.g. 112x112 or 96x96) with the
// artwork centered and ~15% transparent padding. The email displays it at
// 28px (phone) / 52px (desktop) inside a 48px / 80px circle, so it always
// sits fully inside the circle.
//
// SIZING STRATEGY:
//   - BASE sizes = phone sizes (circle 48, halo slot 58, icon 28). Clients
//     that ignore the <style> block (Gmail Android) keep this safe size.
//   - A min-width:481px media query (inside <head>) sizes UP for desktop.
//   - Tracker icons use alt="" so a broken image never spills text into
//     the circle.
//   - Icon columns are 19% wide so the 58px slot fits a ~320px phone.
//
// CONNECTOR-LINE LAYOUT: circles AND line segments are alternating <td>
// cells in one table row, all valign="middle", so the line passes through
// the vertical center of every circle. A second row carries labels/dates.
//
// TIMELINE DATES: the Booked date is always kept. Dates for later steps come
// from `stepDates` (built in buildNotifyArgsFromConsignment from the
// consignment's tracking history).

import { sendEmail } from './mailer';
import { sendSms } from './sms';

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
  stepDates?: Record<string, Date | string>; // e.g. { 'In Transit': '2026-09-20', 'Out for Delivery': ... }
}

export interface NotifyResult {
  email: { attempted: boolean; success: boolean; error?: string };
  sms: { attempted: boolean; success: boolean; error?: string };
}

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
}

export function buildTrackingUrl(cnsNumber: string): string {
  return `${getBaseUrl()}/track?cns=${encodeURIComponent(cnsNumber)}`;
}

function iconUrl(name: string): string {
  return `${getBaseUrl()}/icons/${name}.png`;
}

const STEPS: { key: string; label: string; iconDone: string; iconTodo: string }[] = [
  { key: 'Booked', label: 'Booked', iconDone: 'cart-white', iconTodo: 'cart-gray' },
  { key: 'In Transit', label: 'In Transit', iconDone: 'truck-white', iconTodo: 'truck-gray' },
  { key: 'Out for Delivery', label: 'Out for Delivery', iconDone: 'box-white', iconTodo: 'box-gray' },
  { key: 'Delivered', label: 'Delivered', iconDone: 'home-white', iconTodo: 'home-gray' },
];

/** Small icon shown inline inside the status badge, matching the badge's color. */
function badgeIconFor(status: string): string {
  const s = status.toLowerCase().trim();

  if (s.includes('out for')) return 'box-amber';
  if (s.includes('delivered')) return 'home-green';
  if (s.includes('cancel') || s.includes('hold') || s.includes('delayed'))
    return 'alert-red-badge';
  if (s.includes('transit')) return 'truck-amber';

  return 'cart-blue';
}

const COMPANY_CONTACT = {
  name: 'Smart N Logistics',
  workingAddress: 'Shop No-9, RTO Building, B-Wing, Purnanagar, Chinchwad, Pune – 411019',
  phones: ['+91 7620541167', '+91 9813284560'],
  emails: ['info@smartnlogisticsservice.com', 'smartnlogisticsservice@gmail.com'],
};

function stepIndexFor(status: string): number {
  const s = status.toLowerCase().trim();

  if (s.includes('out for')) return 2;
  if (s.includes('delivered')) return 3;
  if (
    s.includes('transit') ||
    s.includes('delayed') ||
    s.includes('dispatch')
  ) return 1;

  return 0;
}

function statusBadgeColor(status: string) {
  const s = status.toLowerCase().trim();

  if (s.includes('out for'))
    return { bg: '#fef3c7', fg: '#92400e' };

  if (s.includes('delivered'))
    return { bg: '#dcfce7', fg: '#166534' };

  if (s.includes('cancel') || s.includes('hold') || s.includes('delayed'))
    return { bg: '#fee2e2', fg: '#991b1b' };

  if (s.includes('transit'))
    return { bg: '#fef3c7', fg: '#92400e' };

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

/** <img>-based icon — the only icon format every email client renders. */
function iconImg(name: string, size: number, alt: string, className = ''): string {
  return `<img src="${iconUrl(name)}" width="${size}" height="${size}" alt="${alt}"${className ? ` class="${className}"` : ''} style="display:block; width:${size}px; height:${size}px; border:0;" />`;
}

// PHONE (base) sizes. Every circle "slot" is the same fixed outer size,
// whether or not the step has the halo ring, so all icons sit at the same
// height. Desktop sizes come from the min-width media query in <head>.
const SLOT_SIZE = 58;
const CIRCLE_SIZE = 48;
const ICON_SIZE = 28;
const CONNECTOR_HEIGHT =4;

// Column widths for the tracker's single alternating row (icon, line, icon,
// line, ... icon). 4 icon columns + 3 line columns = 100%.
const ICON_COL_PCT = 19;
const LINE_COL_PCT = (100 - ICON_COL_PCT * STEPS.length) / (STEPS.length - 1); // 8

function stepTrackerHtml(args: NotifyArgs): string {
  const currentIdx = stepIndexFor(args.status);
  const isDelayed = args.status.toLowerCase().includes('delayed');

  if (isDelayed) {
    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0; background-color:#fee2e2; border-radius:10px;">
        <tr>
          <td style="padding:16px 18px; vertical-align:middle;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:10px; vertical-align:middle;">${iconImg('alert-red', 22, 'Delayed')}</td>
                <td style="color:#991b1b; font-size:13px; font-weight:bold; line-height:1.4; vertical-align:middle;">
                  This shipment is currently delayed. See tracking history for the latest update.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  let trackerRowCells = '';
  STEPS.forEach((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;
    const iconName = done ? step.iconDone : step.iconTodo;

    const circleBg = done ? '#2563eb' : '#ffffff';
    const circleBorder = done ? '' : 'border:2px solid #e5e7eb;';

    const plainCircle = `
      <table class="email-timeline-circle" role="presentation" width="${CIRCLE_SIZE}" height="${CIRCLE_SIZE}" cellpadding="0" cellspacing="0" style="margin:0 auto;">
        <tr>
          <td width="${CIRCLE_SIZE}" height="${CIRCLE_SIZE}" align="center" valign="middle" style="background-color:${circleBg}; border-radius:50%; overflow:hidden; ${circleBorder}">
            ${iconImg(iconName, ICON_SIZE, '', 'email-timeline-icon')}
          </td>
        </tr>
      </table>`;

    const circleContent = isCurrent
      ? `
        <table class="email-timeline-slot" role="presentation" width="${SLOT_SIZE}" height="${SLOT_SIZE}" cellpadding="0" cellspacing="0" style="margin:0 auto;">
          <tr>
            <td width="${SLOT_SIZE}" height="${SLOT_SIZE}" align="center" valign="middle" style="background-color:#dbeafe; border-radius:50%;">
              ${plainCircle}
            </td>
          </tr>
        </table>`
      : plainCircle;

    // CONNECTOR FIX: short line pieces INSIDE the icon column, running from the
    // circle's edge to the column edge. They meet the line column's bar, so the
    // blue line touches every circle with no gap.
    const bar = (active: boolean, show: boolean) =>
      `<td valign="middle" style="padding:0;">${
        show
          ? `<div class="email-connector-bar" style="height:${CONNECTOR_HEIGHT}px; line-height:${CONNECTOR_HEIGHT}px; font-size:1px; background-color:${active ? '#2563eb' : '#e5e7eb'};">&nbsp;</div>`
          : '&nbsp;'
      }</td>`;

    const leftActive = i <= currentIdx; // segment before this circle
    const rightActive = i + 1 <= currentIdx; // segment after this circle

    trackerRowCells += `<td class="email-timeline-icon-col" width="${ICON_COL_PCT}%" valign="middle" style="padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          ${bar(leftActive, i > 0)}
          <td align="center" valign="middle" style="padding:0; width:1px;">${circleContent}</td>
          ${bar(rightActive, i < STEPS.length - 1)}
        </tr>
      </table>
    </td>`;

    if (i < STEPS.length - 1) {
      const segmentDone = i + 1 <= currentIdx;
      trackerRowCells += `
        <td class="email-timeline-line-col" width="${LINE_COL_PCT}%" valign="middle" style="padding:0;">
          <div class="email-connector-bar" style="height:${CONNECTOR_HEIGHT}px; line-height:${CONNECTOR_HEIGHT}px; font-size:1px; background-color:${segmentDone ? '#2563eb' : '#e5e7eb'};">&nbsp;</div>
        </td>`;
    }
  });

  let labelRowCells = '';
  STEPS.forEach((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;
    const labelColor = done ? '#111827' : '#9ca3af';
    const labelWeight = isCurrent ? '700' : '600';

    let dateLabel = '—';
    if (i === 0) {
      dateLabel = args.bookedDate
        ? formatDate(args.bookedDate)
        : isCurrent
          ? formatDate(new Date())
          : '—';
    } else if (args.stepDates?.[step.key]) {
      dateLabel = formatDate(args.stepDates[step.key]);
    } else if (isCurrent) {
      dateLabel = formatDate(new Date());
    }

    labelRowCells += `
      <td class="email-timeline-icon-col" width="${ICON_COL_PCT}%" align="center" valign="top" style="padding:0;">
        <div class="email-timeline-label" style="font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:15px; font-weight:${labelWeight}; color:${labelColor};">
          ${step.label}
        </div>
        <div class="email-timeline-date" style="font-family:Arial, Helvetica, sans-serif; font-size:11px; line-height:14px; color:#9ca3af; margin-top:2px;">
          ${dateLabel}
        </div>
      </td>`;

    if (i < STEPS.length - 1) {
      labelRowCells += `<td class="email-timeline-line-col" width="${LINE_COL_PCT}%" style="padding:0;">&nbsp;</td>`;
    }

  });

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; margin:30px 0 0 0;">
      <tr>${trackerRowCells}</tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; margin:10px 0 24px 0;">
      <tr>${labelRowCells}</tr>
    </table>
  `;
}

function contactCardHtml(): string {
  const row = (iconName: string, alt: string, label: string, lines: string[]) => `
    <tr>
      <td style="padding:14px 0; vertical-align:top; width:40px;">
        <table role="presentation" width="32" cellpadding="0" cellspacing="0">
          <tr>
            <td width="32" height="32" align="center" valign="middle" style="border:1px solid #f59e0b; border-radius:6px;">
              ${iconImg(iconName, 20, alt)}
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
    <table class="email-contact" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb; border-radius:8px; padding:4px 20px;">
      ${row('pin-orange', 'Location', 'Working Office', [COMPANY_CONTACT.workingAddress])}
      ${row('phone-orange', 'Phone', 'Phone', COMPANY_CONTACT.phones)}
      ${row('mail-orange', 'Email', 'Email', COMPANY_CONTACT.emails)}
    </table>`;
}

function buildEmailHtml(args: NotifyArgs, trackingUrl: string) {
  const badge = statusBadgeColor(args.status);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="x-apple-disable-message-reformatting" />
<title>Consignment ${args.cnsNumber}</title>
<style>
  /* Base sizes are the PHONE sizes (safe even in clients that ignore this
     block, like the Gmail Android app). This block sizes UP for desktop. */
  @media only screen and (min-width: 481px) {
    .email-timeline-slot, .email-timeline-slot td { width:96px !important; height:96px !important; }
    .email-timeline-circle, .email-timeline-circle td { width:80px !important; height:80px !important; }
    .email-timeline-icon { width:52px !important; height:52px !important; }
    .email-timeline-label { font-size:14px !important; line-height:18px !important; white-space:nowrap !important; }
    .email-timeline-date { font-size:12px !important; line-height:18px !important; white-space:nowrap !important; }
    .email-connector-bar { height:7px !important; line-height:7px !important; }
  }
  @media only screen and (max-width: 480px) {
    .email-shell { width:100% !important; border-radius:0 !important; }
    .email-header { padding:18px 16px !important; }
    .email-content { padding:16px !important; }
    .email-header-row > tbody > tr > td { display:block !important; width:100% !important; text-align:left !important; }
    .email-status { padding:10px 0 0 !important; }
    .email-address-cell { display:block !important; width:auto !important; border-left:0 !important; border-radius:8px !important; padding:12px !important; }
    .email-metric { display:block !important; width:100% !important; box-sizing:border-box !important; }
    .email-metric-gap { display:none !important; }
    .email-timeline-label, .email-timeline-date { overflow-wrap:anywhere !important; word-break:break-word !important; }
    .email-cta a { display:block !important; padding:13px 12px !important; }
    .email-contact { padding:4px 12px !important; }
    .email-wrap-text { overflow-wrap:anywhere !important; word-break:break-word !important; }
  }
</style>
</head>
<body style="margin:0; padding:16px 0; background-color:#f3f4f6;">
<div class="email-shell" style="width:100%; max-width:600px; box-sizing:border-box; font-family:Arial, Helvetica, sans-serif; margin:0 auto; background-color:#ffffff; border:1px solid #e5e7eb; border-radius:12px; overflow:hidden;">

  <div class="email-header" style="background-color:#1f2937; padding:24px; color:#ffffff;">
    <h2 style="margin:0 0 4px 0; font-size:20px;">${COMPANY_CONTACT.name}</h2>
    <p style="margin:0; font-size:13px; color:#9ca3af;">Consignment Update</p>
  </div>

  <div class="email-content" style="padding:24px;">
    <table class="email-header-row" role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <p style="margin:0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">CNS Number</p>
          <p style="margin:2px 0 0 0; font-size:24px; font-weight:bold; color:#1f2937;">${args.cnsNumber}</p>
        </td>
        <td class="email-status" align="right" style="vertical-align:top;">
          <table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-block; background-color:${badge.bg}; border-radius:999px;">
            <tr>
              <td style="padding:6px 14px 6px 12px; vertical-align:middle;">
                <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                  <td style="padding-right:6px; vertical-align:middle;">${iconImg(badgeIconFor(args.status), 16, '')}</td>
                  <td style="color:${badge.fg}; font-size:13px; font-weight:bold; vertical-align:middle; white-space:nowrap;">${args.status}</td>
                </tr></table>
              </td>
            </tr>
          </table>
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
        <td class="email-address-cell" style="width:50%; background-color:#f9fafb; padding:14px; border-radius:8px 0 0 8px; vertical-align:top;">
          <p style="margin:0 0 4px 0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">From</p>
          <p style="margin:0; font-weight:bold; color:#1f2937; font-size:14px;">${args.consignorName || '—'}</p>
          <p class="email-wrap-text" style="margin:4px 0 0 0; color:#6b7280; font-size:12px; line-height:1.5;">${args.fromAddress || ''}${args.fromState ? `<br/>${args.fromState}` : ''}</p>
        </td>
        <td class="email-address-cell" style="width:50%; background-color:#f9fafb; padding:14px; border-radius:0 8px 8px 0; vertical-align:top; border-left:1px solid #e5e7eb;">
          <p style="margin:0 0 4px 0; font-size:11px; letter-spacing:0.5px; color:#9ca3af; text-transform:uppercase;">To</p>
          <p style="margin:0; font-weight:bold; color:#1f2937; font-size:14px;">${args.consigneeName || '—'}</p>
          <p class="email-wrap-text" style="margin:4px 0 0 0; color:#6b7280; font-size:12px; line-height:1.5;">${args.toAddress || ''}${args.toState ? `<br/>${args.toState}` : ''}</p>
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
        ${args.packages ? `<td class="email-metric" style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Packages</div><div style="font-weight:bold; color:#1f2937;">${args.packages}</div></td><td class="email-metric-gap" style="width:8px;"></td>` : ''}
        ${args.actualWeight ? `<td class="email-metric" style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Weight</div><div style="font-weight:bold; color:#1f2937;">${args.actualWeight} kg</div></td><td class="email-metric-gap" style="width:8px;"></td>` : ''}
        ${args.lorryNo ? `<td class="email-metric" style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Lorry No.</div><div style="font-weight:bold; color:#1f2937;">${args.lorryNo}</div></td><td class="email-metric-gap" style="width:8px;"></td>` : ''}
        ${args.basisOfBooking ? `<td class="email-metric" style="background-color:#eff6ff; padding:10px; border-radius:6px; text-align:center;"><div style="font-size:11px; color:#6b7280;">Booking</div><div style="font-weight:bold; color:#1f2937;">${args.basisOfBooking}</div></td>` : ''}
      </tr>
    </table>`
        : ''
    }

    <div class="email-cta" style="text-align:center; margin:24px 0 8px 0;">
      <a href="${trackingUrl}"
         style="display:inline-block; background-color:#2563eb; color:#ffffff; text-decoration:none; padding:13px 32px; border-radius:8px; font-weight:bold; font-size:15px;">
        View Full Tracking Details
      </a>
    </div>

    <div style="margin-top:20px;">
      ${contactCardHtml()}
    </div>
  </div>
</div>
</body>
</html>`.trim();
}

/**
 * Builds NotifyArgs from a saved consignment document, including the booking
 * date and the date each step was first reached (from trackingUpdates), so
 * every email shows the full timeline with real dates.
 */
export function buildNotifyArgsFromConsignment(
  c: any,
  override: { status: string; location?: string; remarks?: string }
): NotifyArgs {
  const stepDates: Record<string, Date | string> = {};
  const updates: any[] = Array.isArray(c.trackingUpdates) ? c.trackingUpdates : [];

  for (const u of updates) {
    if (!u?.status || !u?.timestamp) continue;
    const s = String(u.status).toLowerCase();
    if (s.includes('cancel') || s.includes('hold') || s.includes('delayed')) continue;
    const idx = stepIndexFor(u.status);
    if (idx === 0) continue; // Booked uses bookedDate
    const key = STEPS[idx].key;
    if (!stepDates[key]) stepDates[key] = u.timestamp; // keep the first time it was reached
  }

  return {
    cnsNumber: c.cnsNumber,
    status: override.status,
    location: override.location,
    remarks: override.remarks,
    email: c.consigneeEmail || undefined,
    phone: c.consigneePhone || undefined,
    customerName: c.consigneeName,
    consignorName: c.consignorName,
    fromAddress: c.fromAddress,
    fromState: c.fromState,
    consigneeName: c.consigneeName,
    toAddress: c.toAddress,
    toState: c.toState,
    packages: c.packages,
    actualWeight: c.actualWeight,
    lorryNo: c.lorryNo,
    basisOfBooking: c.basisOfBooking,
    bookedDate: c.bookedDate || c.createdAt,
    stepDates,
  };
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