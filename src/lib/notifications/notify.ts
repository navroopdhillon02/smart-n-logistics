// 📁 FILE LOCATION: lib/notifications/notify.ts

import type { IConsignment, ConsignmentStatus } from '../../models/Consignment';
import { buildStatusEmail, buildStatusSms, TemplateContext } from './templates';
import { sendEmail } from './mailer';
import { sendSms } from './sms';

export interface NotifyOptions {
  note?: string;
  location?: string;
}

export interface NotifyResult {
  email: { attempted: boolean; success: boolean; error?: string };
  sms: { attempted: boolean; success: boolean; error?: string };
}

export function buildTrackingUrl(trackingNumber: string): string {
  const base =
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
  return `${base}/track/${trackingNumber}`;
}

/**
 * Sends the customer an email and SMS for the given status.
 *
 * Deliberately never throws — a failed notification should not roll back a
 * legitimate status update. Failures are returned and written to notificationLog
 * so you can see them in the admin panel and retry.
 */
export async function notifyStatusChange(
  consignment: IConsignment,
  status: ConsignmentStatus,
  options: NotifyOptions = {}
): Promise<NotifyResult> {
  const ctx: TemplateContext = {
    customerName: consignment.customerName,
    trackingNumber: consignment.trackingNumber,
    trackingUrl: buildTrackingUrl(consignment.trackingNumber),
    serviceType: consignment.serviceType,
    deliveryAddress: consignment.deliveryAddress,
    note: options.note,
    location: options.location,
    estimatedDelivery: consignment.estimatedDelivery,
  };

  const result: NotifyResult = {
    email: { attempted: false, success: false },
    sms: { attempted: false, success: false },
  };

  // ---- Email ----
  if (consignment.notifyByEmail && consignment.email) {
    result.email.attempted = true;
    try {
      const { subject, html, text } = buildStatusEmail(status, ctx);
      await sendEmail({ to: consignment.email, subject, html, text });
      result.email.success = true;
      consignment.notificationLog.push({
        channel: 'email',
        status,
        to: consignment.email,
        success: true,
        sentAt: new Date(),
      });
    } catch (err: any) {
      const msg = err?.message || 'Unknown email error';
      result.email.error = msg;
      console.error(`[notify] Email failed for ${consignment.trackingNumber}:`, msg);
      consignment.notificationLog.push({
        channel: 'email',
        status,
        to: consignment.email,
        success: false,
        error: msg,
        sentAt: new Date(),
      });
    }
  }

  // ---- SMS ----
  if (consignment.notifyBySms && consignment.phone) {
    result.sms.attempted = true;
    const smsRes = await sendSms(consignment.phone, buildStatusSms(status, ctx));
    result.sms.success = smsRes.success;
    if (!smsRes.success) {
      result.sms.error = smsRes.error;
      console.error(`[notify] SMS failed for ${consignment.trackingNumber}:`, smsRes.error);
    }
    consignment.notificationLog.push({
      channel: 'sms',
      status,
      to: consignment.phone,
      success: smsRes.success,
      error: smsRes.error,
      sentAt: new Date(),
    });
  }

  return result;
}