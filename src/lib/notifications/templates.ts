// 📁 FILE LOCATION: lib/notifications/templates.ts

import type { ConsignmentStatus } from '../../models/Consignment';

export interface TemplateContext {
  customerName: string;
  trackingNumber: string;
  trackingUrl: string;
  serviceType: string;
  deliveryAddress: string;
  note?: string;
  location?: string;
  estimatedDelivery?: Date | null;
}

interface StatusCopy {
  label: string;
  subject: (ctx: TemplateContext) => string;
  headline: string;
  body: (ctx: TemplateContext) => string;
  /** Kept short — SMS is billed per 160 chars and DLT templates are fixed length. */
  sms: (ctx: TemplateContext) => string;
  accent: string;
}

const COMPANY = {
  name: 'Smart N Logistics',
  address: '1204, Logistics Park, New Delhi, India 110037',
  phone: '+91 98765 43210',
  email: 'info@smartnlogisticsservice.com',
};

function formatDate(d?: Date | null): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const STATUS_COPY: Record<ConsignmentStatus, StatusCopy> = {
  pending: {
    label: 'Booking Confirmed',
    accent: '#6b7280',
    subject: (c) => `Booking confirmed — ${c.trackingNumber}`,
    headline: 'Your booking is confirmed',
    body: (c) =>
      `We have received your booking for ${c.serviceType}. Your consignment is queued for pickup and you will be notified as soon as it is processed.`,
    sms: (c) =>
      `${COMPANY.name}: Booking confirmed. Tracking ID ${c.trackingNumber}. Track: ${c.trackingUrl}`,
  },

  processing: {
    label: 'Processing',
    accent: '#f59e0b',
    subject: (c) => `Your consignment is being processed — ${c.trackingNumber}`,
    headline: 'We are processing your consignment',
    body: (c) =>
      `Your consignment is being prepared at our facility. Documentation and packaging checks are underway. We will let you know the moment it is picked up.`,
    sms: (c) =>
      `${COMPANY.name}: Your consignment ${c.trackingNumber} is being processed. Track: ${c.trackingUrl}`,
  },

  picked_up: {
    label: 'Picked Up',
    accent: '#3b82f6',
    subject: (c) => `Picked up — ${c.trackingNumber}`,
    headline: 'Your consignment has been picked up',
    body: (c) =>
      `Our team has collected your consignment${
        c.location ? ` from ${c.location}` : ''
      }. It is now entering our transit network.`,
    sms: (c) =>
      `${COMPANY.name}: Consignment ${c.trackingNumber} picked up. Track: ${c.trackingUrl}`,
  },

  in_transit: {
    label: 'In Transit',
    accent: '#2563eb',
    subject: (c) => `On its way — ${c.trackingNumber}`,
    headline: 'Your consignment is on the move',
    body: (c) =>
      `Your consignment is currently in transit${
        c.location ? `, last scanned at ${c.location}` : ''
      }. Estimated delivery: ${formatDate(c.estimatedDelivery)}.`,
    sms: (c) =>
      `${COMPANY.name}: Consignment ${c.trackingNumber} is in transit. Track: ${c.trackingUrl}`,
  },

  out_for_delivery: {
    label: 'Out for Delivery',
    accent: '#8b5cf6',
    subject: (c) => `Out for delivery today — ${c.trackingNumber}`,
    headline: 'Out for delivery',
    body: (c) =>
      `Good news — your consignment is out for delivery today and will arrive at ${c.deliveryAddress}. Please ensure someone is available to receive it.`,
    sms: (c) =>
      `${COMPANY.name}: Consignment ${c.trackingNumber} is out for delivery today. Track: ${c.trackingUrl}`,
  },

  delivered: {
    label: 'Delivered',
    accent: '#16a34a',
    subject: (c) => `Delivered — ${c.trackingNumber}`,
    headline: 'Your consignment has been delivered',
    body: (c) =>
      `Your consignment was successfully delivered to ${c.deliveryAddress}. Thank you for choosing ${COMPANY.name}. We would love to hear how we did.`,
    sms: (c) =>
      `${COMPANY.name}: Consignment ${c.trackingNumber} has been delivered. Thank you! ${c.trackingUrl}`,
  },

  cancelled: {
    label: 'Cancelled',
    accent: '#dc2626',
    subject: (c) => `Consignment cancelled — ${c.trackingNumber}`,
    headline: 'Your consignment has been cancelled',
    body: (c) =>
      `Your consignment has been cancelled${
        c.note ? `. Reason: ${c.note}` : ''
      }. If this was unexpected, please contact us at ${COMPANY.phone} and we will sort it out.`,
    sms: (c) =>
      `${COMPANY.name}: Consignment ${c.trackingNumber} has been cancelled. Contact ${COMPANY.phone} for help.`,
  },
};

/** Visual progress bar showing where the consignment is in the journey. */
function progressBar(current: ConsignmentStatus): string {
  const steps: ConsignmentStatus[] = [
    'processing',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
  ];

  if (current === 'cancelled' || current === 'pending') return '';

  const currentIndex = steps.indexOf(current);

  const cells = steps
    .map((s, i) => {
      const done = i <= currentIndex;
      const bg = done ? STATUS_COPY[s].accent : '#e5e7eb';
      const color = done ? '#1f2937' : '#9ca3af';
      const weight = i === currentIndex ? 'bold' : 'normal';
      return `
        <td style="width:20%; text-align:center; padding:0 2px; vertical-align:top;">
          <div style="height:6px; background-color:${bg}; border-radius:3px; margin-bottom:8px;"></div>
          <span style="font-size:11px; color:${color}; font-weight:${weight};">${STATUS_COPY[s].label}</span>
        </td>`;
    })
    .join('');

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
      <tr>${cells}</tr>
    </table>`;
}

export function buildStatusEmail(status: ConsignmentStatus, ctx: TemplateContext) {
  const copy = STATUS_COPY[status];

  const html = `
<div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; background-color:#ffffff;">
  <div style="background-color:#1f2937; padding:24px; color:#ffffff; border-radius:8px 8px 0 0;">
    <h2 style="margin:0 0 4px 0; font-size:20px;">${COMPANY.name}</h2>
    <p style="margin:0; font-size:13px; color:#9ca3af;">Consignment Update</p>
  </div>

  <div style="background-color:#f3f4f6; padding:24px; border-radius:0 0 8px 8px;">
    <span style="display:inline-block; background-color:${copy.accent}; color:#ffffff; padding:5px 14px; border-radius:999px; font-size:12px; font-weight:bold; letter-spacing:0.4px;">
      ${copy.label.toUpperCase()}
    </span>

    <h3 style="color:#1f2937; margin:16px 0 8px 0; font-size:18px;">${copy.headline}</h3>
    <p style="color:#374151; line-height:1.6; margin:0 0 4px 0;">Hi <strong>${ctx.customerName}</strong>,</p>
    <p style="color:#374151; line-height:1.6; margin:8px 0;">${copy.body(ctx)}</p>

    ${progressBar(status)}

    <div style="background-color:#ffffff; padding:16px; margin:20px 0; border-left:4px solid ${copy.accent}; border-radius:4px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px; color:#374151;">
        <tr><td style="padding:4px 0; color:#6b7280;">Tracking ID</td><td style="padding:4px 0; text-align:right;"><strong>${ctx.trackingNumber}</strong></td></tr>
        <tr><td style="padding:4px 0; color:#6b7280;">Service</td><td style="padding:4px 0; text-align:right;">${ctx.serviceType}</td></tr>
        <tr><td style="padding:4px 0; color:#6b7280;">Deliver to</td><td style="padding:4px 0; text-align:right;">${ctx.deliveryAddress}</td></tr>
        ${
          ctx.estimatedDelivery
            ? `<tr><td style="padding:4px 0; color:#6b7280;">Est. delivery</td><td style="padding:4px 0; text-align:right;">${formatDate(
                ctx.estimatedDelivery
              )}</td></tr>`
            : ''
        }
        ${
          ctx.location
            ? `<tr><td style="padding:4px 0; color:#6b7280;">Location</td><td style="padding:4px 0; text-align:right;">${ctx.location}</td></tr>`
            : ''
        }
      </table>
    </div>

    ${
      ctx.note
        ? `<div style="background-color:#fffbeb; padding:12px 16px; margin:16px 0; border-radius:4px; border:1px solid #fde68a;">
             <p style="margin:0; color:#92400e; font-size:14px;"><strong>Note:</strong> ${ctx.note}</p>
           </div>`
        : ''
    }

    <div style="text-align:center; margin:28px 0;">
      <a href="${ctx.trackingUrl}"
         style="display:inline-block; background-color:#2563eb; color:#ffffff; text-decoration:none; padding:13px 32px; border-radius:6px; font-weight:bold; font-size:15px;">
        Track Your Consignment
      </a>
      <p style="color:#9ca3af; font-size:12px; margin-top:12px; word-break:break-all;">
        Or paste this link: ${ctx.trackingUrl}
      </p>
    </div>

    <div style="background-color:#f9fafb; padding:16px; margin-top:20px; border-radius:4px;">
      <p style="color:#6b7280; margin:0; font-size:13px; line-height:1.6;">
        <strong>${COMPANY.name}</strong><br/>
        ${COMPANY.address}<br/>
        Phone: ${COMPANY.phone}<br/>
        Email: ${COMPANY.email}
      </p>
    </div>
  </div>
</div>`.trim();

  const text = `
${COMPANY.name} — ${copy.label}

Hi ${ctx.customerName},

${copy.body(ctx)}

Tracking ID: ${ctx.trackingNumber}
Service: ${ctx.serviceType}
Deliver to: ${ctx.deliveryAddress}
${ctx.estimatedDelivery ? `Est. delivery: ${formatDate(ctx.estimatedDelivery)}\n` : ''}${ctx.note ? `Note: ${ctx.note}\n` : ''}
Track your consignment: ${ctx.trackingUrl}

${COMPANY.name}
${COMPANY.address}
Phone: ${COMPANY.phone}
`.trim();

  return { subject: copy.subject(ctx), html, text };
}

export function buildStatusSms(status: ConsignmentStatus, ctx: TemplateContext): string {
  return STATUS_COPY[status].sms(ctx);
}