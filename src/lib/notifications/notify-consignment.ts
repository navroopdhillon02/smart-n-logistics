// 📁 FILE LOCATION: src/lib/notifications/notify-consignment.ts
// COMPLETE FILE — replace your entire file with this.
//
// ICON APPROACH: inline <svg> is not used — Gmail strips <svg> tags from
// email bodies, and Outlook desktop (Windows) has no SVG support at all.
// Icons are hosted PNG files referenced via <img src="...">, the one format
// every email client renders consistently.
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
// so they are served at ${NEXT_PUBLIC_BASE_URL}/icons/<name>.png. Set that
// env var to your real deployed domain in production, e.g.
// https://smartnlogisticsservice.com — a localhost value will silently
// break every image and the tracking link once the email leaves your
// machine.
//
// CONNECTOR-LINE LAYOUT: matches the /track website's look, where the
// connector line passes through the vertical center of each icon circle.
// The website gets that for free with absolute positioning; the email-safe
// way to get the same result is to put the circles AND the line segments
// as alternating <td> cells in one single table row, all valign="middle" —
// since they share a row, the browser/Outlook centers them on the same
// vertical line automatically. No negative margins, no overlap hacks, no
// absolute positioning (Outlook's Word engine doesn't support any of
// those reliably) — just plain table cell vertical alignment. A second,
// separate row underneath (using the exact same column widths) carries
// the labels and dates.
//
// SIZE BUMP: icons/circles/bar enlarged from the original pass — CIRCLE_SIZE
// 58→80, ICON_SIZE 30→42, connector bar height 3px→7px. SLOT_SIZE (the
// invisible centering box for the current-step halo) is 96.
//
// TIMELINE DATES: the Booked date is always kept. Dates for the other steps
// can be passed via `stepDates` (keyed by 'In Transit', 'Out for Delivery',
// 'Delivered') so earlier steps keep their dates on later updates.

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
function iconImg(name: string, size: number, alt: string): string {
  return `<img src="${iconUrl(name)}" width="${size}" height="${size}" alt="${alt}" style="display:block; width:${size}px; height:${size}px; border:0;" />`;
}

// Every circle "slot" is the same fixed outer size, whether or not this step
// has the halo ring — this keeps every step's icon at the same height.
//
// Enlarged sizing: bigger circles, bigger icons, thicker connector bar.
const SLOT_SIZE = 96;        // was 74
const CIRCLE_SIZE = 80;      // was 58
const ICON_SIZE = 56;        // was 30, then 42 — bumped again so the icon fills most of the circle
const CONNECTOR_HEIGHT = 7;  // was 3 (px)

// Column widths for the tracker's single alternating row (icon, line, icon,
// line, ... icon). 4 icon columns + 3 line columns = 100%.
const ICON_COL_PCT = 15;
const LINE_COL_PCT = (100 - ICON_COL_PCT * STEPS.length) / (STEPS.length - 1); // ≈13.33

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

  // Single row, icon and line cells alternating: [icon][line][icon][line]
  // [icon][line][icon]. Every cell in this row is valign="middle", so the
  // thin connector <div> and the circle naturally share the same vertical
  // center — no overlap hack, no negative margins, just normal table cell
  // vertical alignment. This is the same trick your website gets "for free"
  // from absolute positioning, done the email-safe way (Outlook included).
  let trackerRowCells = '';
  STEPS.forEach((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;
    const iconName = done ? step.iconDone : step.iconTodo;

    // Matches the website: completed/current steps are solid blue circles;
    // upcoming steps are white circles with a light gray border (not a
    // filled gray disc) — same as the site's bg-white/border-gray-200 look.
    const circleBg = done ? '#2563eb' : '#ffffff';
    const circleBorder = done ? '' : 'border:2px solid #e5e7eb;';

    const plainCircle = `
      <table role="presentation" width="${CIRCLE_SIZE}" height="${CIRCLE_SIZE}" cellpadding="0" cellspacing="0" style="margin:0 auto;">
        <tr>
          <td width="${CIRCLE_SIZE}" height="${CIRCLE_SIZE}" align="center" valign="middle" style="background-color:${circleBg}; border-radius:50%; ${circleBorder}">
            ${iconImg(iconName, ICON_SIZE, step.label)}
          </td>
        </tr>
      </table>`;

    const circleContent = isCurrent
      ? `
        <table role="presentation" width="${SLOT_SIZE}" height="${SLOT_SIZE}" cellpadding="0" cellspacing="0" style="margin:0 auto;">
          <tr>
            <td width="${SLOT_SIZE}" height="${SLOT_SIZE}" align="center" valign="middle" style="background-color:#dbeafe; border-radius:50%;">
              ${plainCircle}
            </td>
          </tr>
        </table>`
      : plainCircle;

    trackerRowCells += `<td width="${ICON_COL_PCT}%" align="center" valign="middle" style="padding:0;">${circleContent}</td>`;

    if (i < STEPS.length - 1) {
      // The segment between step i and step i+1 is "done" once we've
      // reached step i+1 — matches the site's isComplete logic per segment.
      const segmentDone = i + 1 <= currentIdx;
      trackerRowCells += `
        <td width="${LINE_COL_PCT}%" valign="middle" style="padding:0;">
          <div style="height:${CONNECTOR_HEIGHT}px; line-height:${CONNECTOR_HEIGHT}px; font-size:1px; background-color:${segmentDone ? '#2563eb' : '#e5e7eb'}; border-radius:${CONNECTOR_HEIGHT}px;">&nbsp;</div>
        </td>`;
    }
  });

  // Second row: labels + dates, using the EXACT same column widths as the
  // tracker row above so everything lines up — the line columns just get
  // an empty cell.
  let labelRowCells = '';
  STEPS.forEach((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;
    const labelColor = done ? '#111827' : '#9ca3af';
    const labelWeight = isCurrent ? '700' : '600';

    let dateLabel = '—';
    if (i === 0) {
      // Booked date is always kept; falls back to today only if it's the
      // current step and no date was given.
      dateLabel = args.bookedDate
        ? formatDate(args.bookedDate)
        : isCurrent
          ? formatDate(new Date())
          : '—';
    } else if (args.stepDates?.[step.key]) {
      // Earlier steps keep the date they were reached on.
      dateLabel = formatDate(args.stepDates[step.key]);
    } else if (isCurrent) {
      dateLabel = formatDate(new Date());
    }

    labelRowCells += `
      <td width="${ICON_COL_PCT}%" align="center" valign="top" style="padding:0;">
        <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:18px; font-weight:${labelWeight}; color:${labelColor}; white-space:nowrap;">
          ${step.label}
        </div>
        <div style="font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:18px; color:#9ca3af; margin-top:2px; white-space:nowrap;">
          ${dateLabel}
        </div>
      </td>`;

    if (i < STEPS.length - 1) {
      labelRowCells += `<td width="${LINE_COL_PCT}%" style="padding:0;">&nbsp;</td>`;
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
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb; border-radius:8px; padding:4px 20px;">
      ${row('pin-orange', 'Location', 'Working Office', [COMPANY_CONTACT.workingAddress])}
      ${row('phone-orange', 'Phone', 'Phone', COMPANY_CONTACT.phones)}
      ${row('mail-orange', 'Email', 'Email', COMPANY_CONTACT.emails)}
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