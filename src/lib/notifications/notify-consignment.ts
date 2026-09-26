// 📁 FILE LOCATION: src/lib/notifications/notify-consignment.ts
// COMPLETE FILE — replace your entire file with this.
//
// ICON APPROACH CHANGED: inline <svg> was removed entirely. Testing showed
// icons render as blank boxes or as literal fallback letters — this is
// because Gmail strips <svg> tags from email bodies (not on its allow-list),
// AND strips/mangles HTML conditional comments, and Outlook desktop (Windows)
// has no SVG support at all. No major email client reliably renders inline
// SVG in an email body — this is a platform limitation, not a code bug.
//
// The one image format every client (Gmail, Outlook desktop/web, Apple Mail,
// Yahoo) renders consistently is a plain <img src="..."> pointing at a
// hosted file. So icons are now PNG files referenced by URL.
//
// SETUP REQUIRED: place the generated icon PNGs in your Next.js project at
//   public/icons/cart-white.png    public/icons/cart-gray.png
//   public/icons/truck-white.png   public/icons/truck-gray.png
//   public/icons/box-white.png     public/icons/box-gray.png
//   public/icons/home-white.png    public/icons/home-gray.png
//   public/icons/alert-red.png
//   public/icons/pin-orange.png
//   public/icons/phone-orange.png
//   public/icons/mail-orange.png
// so they are served at ${NEXT_PUBLIC_BASE_URL}/icons/<name>.png. If this
// env var isn't set to your real deployed domain, image URLs will point at
// localhost and won't load in an actual inbox — make sure it's set in
// production (e.g. https://smartnlogisticsservice.com).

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

const STEPS: { key: string; label: string; iconDone: string; iconTodo: string; badgeIcon: string }[] = [
  { key: 'Booked', label: 'Booked', iconDone: 'cart-white', iconTodo: 'cart-gray', badgeIcon: 'cart-blue' },
  { key: 'In Transit', label: 'In Transit', iconDone: 'truck-white', iconTodo: 'truck-gray', badgeIcon: 'truck-amber' },
  { key: 'Out for Delivery', label: 'Out for Delivery', iconDone: 'box-white', iconTodo: 'box-gray', badgeIcon: 'box-amber' },
  { key: 'Delivered', label: 'Delivered', iconDone: 'home-white', iconTodo: 'home-gray', badgeIcon: 'home-green' },
];

/** Small icon shown inline inside the status badge, matching the badge's color. */
function badgeIconFor(status: string): string {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 'home-green';
  if (s.includes('cancel') || s.includes('hold') || s.includes('delayed')) return 'alert-red-badge';
  if (s.includes('out for')) return 'box-amber';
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

/** <img>-based icon — the only icon format every email client renders. */
function iconImg(name: string, size: number, alt: string): string {
  return `<img src="${iconUrl(name)}" width="${size}" height="${size}" alt="${alt}" style="display:block; width:${size}px; height:${size}px; border:0;" />`;
}

function stepTrackerHtml(args: NotifyArgs): string {
  const currentIdx = stepIndexFor(args.status);
  const isDelayed = args.status.toLowerCase().includes('delayed');

  if (isDelayed) {
    return `
      <table
        role="presentation"
        width="100%"
        cellpadding="0"
        cellspacing="0"
        style="margin:24px 0; background-color:#fee2e2; border-radius:10px;"
      >
        <tr>
          <td style="padding:16px 18px; vertical-align:middle;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:10px; vertical-align:middle;">
                  ${iconImg('alert-red', 20, 'Delayed')}
                </td>

                <td
                  style="
                    color:#991b1b;
                    font-size:13px;
                    font-weight:bold;
                    line-height:1.4;
                    vertical-align:middle;
                  "
                >
                  This shipment is currently delayed.
                  See tracking history for the latest update.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  /*
   * SECOND IMAGE STYLE
   *
   * Large circles
   * Blue completed/current steps
   * Light-blue halo around current step
   * Gray future steps
   * Blue connector up to current step
   * Labels + dates underneath
   */

  const connectorCells = STEPS.map((_, i) => {
    if (i === 0) {
      return `
        <td
          width="12.5%"
          style="padding:0;"
        ></td>
      `;
    }

    const segmentDone = i <= currentIdx;

    return `
      <td
        width="25%"
        style="padding:0 4px; vertical-align:middle;"
      >
        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
        >
          <tr>
            <td
              style="
                height:3px;
                line-height:3px;
                font-size:1px;
                background-color:${segmentDone ? '#2563eb' : '#e5e7eb'};
                border-radius:3px;
              "
            >
              &nbsp;
            </td>
          </tr>
        </table>
      </td>
    `;
  }).join('') + `
    <td width="12.5%" style="padding:0;"></td>
  `;

  const circleCells = STEPS.map((step, i) => {
    const done = i <= currentIdx;
    const isCurrent = i === currentIdx;

    const circleBg = done ? '#2563eb' : '#e5e7eb';
    const iconName = done ? step.iconDone : step.iconTodo;

    const labelColor = done
      ? '#111827'
      : '#9ca3af';

    const labelWeight = isCurrent
      ? '700'
      : '600';

    let dateLabel = '—';

    if (i === 0) {
      dateLabel = formatDate(args.bookedDate);
    } else if (isCurrent) {
      dateLabel = formatDate(new Date());
    }

    /*
     * Inner circle
     */
    const innerCircle = `
      <table
        role="presentation"
        width="58"
        height="58"
        cellpadding="0"
        cellspacing="0"
        style="margin:0 auto;"
      >
        <tr>
          <td
            width="58"
            height="58"
            align="center"
            valign="middle"
            style="
              width:58px;
              height:58px;
              background-color:${circleBg};
              border-radius:50%;
            "
          >
            ${iconImg(iconName, 26, step.label)}
          </td>
        </tr>
      </table>
    `;

    /*
     * Current step gets the light-blue halo
     * exactly like the second screenshot.
     */
    const circle = isCurrent
      ? `
        <table
          role="presentation"
          width="74"
          height="74"
          cellpadding="0"
          cellspacing="0"
          style="margin:0 auto 10px auto;"
        >
          <tr>
            <td
              width="74"
              height="74"
              align="center"
              valign="middle"
              style="
                width:74px;
                height:74px;
                background-color:#dbeafe;
                border-radius:50%;
              "
            >
              ${innerCircle}
            </td>
          </tr>
        </table>
      `
      : `
        <table
          role="presentation"
          width="58"
          height="58"
          cellpadding="0"
          cellspacing="0"
          style="margin:0 auto 26px auto;"
        >
          <tr>
            <td
              width="58"
              height="58"
              align="center"
              valign="middle"
            >
              ${innerCircle}
            </td>
          </tr>
        </table>
      `;

    return `
      <td
        width="25%"
        align="center"
        valign="top"
        style="
          width:25%;
          text-align:center;
          vertical-align:top;
          padding:0;
        "
      >

        ${circle}

        <div
          style="
            font-family:Arial, Helvetica, sans-serif;
            font-size:14px;
            line-height:18px;
            font-weight:${labelWeight};
            color:${labelColor};
            white-space:nowrap;
          "
        >
          ${step.label}
        </div>

        <div
          style="
            font-family:Arial, Helvetica, sans-serif;
            font-size:12px;
            line-height:18px;
            color:#9ca3af;
            margin-top:4px;
            white-space:nowrap;
          "
        >
          ${dateLabel}
        </div>

      </td>
    `;
  }).join('');

  return `
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="
        width:100%;
        margin:30px 0 24px 0;
      "
    >

      <!-- CONNECTOR LINE -->
      <tr>
        ${connectorCells}
      </tr>

      <!-- CIRCLES + LABELS -->
      <tr>
        ${circleCells}
      </tr>

    </table>
  `;
}

function contactCardHtml(): string {
  const row = (iconName: string, alt: string, label: string, lines: string[]) => `
    <tr>
      <td style="padding:14px 0; vertical-align:top; width:36px;">
        <table role="presentation" width="28" cellpadding="0" cellspacing="0">
          <tr>
            <td width="28" height="28" align="center" valign="middle" style="border:1px solid #f59e0b; border-radius:6px;">
              ${iconImg(iconName, 15, alt)}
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
                  <td style="padding-right:6px; vertical-align:middle;">${iconImg(badgeIconFor(args.status), 14, '')}</td>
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