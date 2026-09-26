// 📁 FILE LOCATION: lib/notifications/sms.ts

/**
 * Provider-agnostic SMS sender.
 *
 * Set SMS_PROVIDER to one of: msg91 | fast2sms | twilio | console
 * "console" just logs to terminal — use it in development so you don't burn credits.
 *
 * IMPORTANT (India): transactional SMS requires DLT registration. Your sender ID
 * and each message template must be pre-approved. The text you send must match
 * the approved template exactly — only the variables change.
 */

export interface SmsResult {
  success: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}

/**
 * Normalises an Indian phone number to E.164 (+91XXXXXXXXXX).
 * Accepts: 9876543210, 09876543210, +91 98765 43210, 919876543210
 */
export function normalisePhone(raw: string, defaultCountryCode = '91'): string | null {
  if (!raw) return null;

  // Strip everything that isn't a digit
  let digits = raw.replace(/\D/g, '');

  // Drop a leading 0 (common in Indian local format)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // Bare 10-digit number -> prepend country code
  if (digits.length === 10) {
    digits = defaultCountryCode + digits;
  }

  // Sanity check: country code + 10 digits
  if (digits.length < 11 || digits.length > 15) {
    return null;
  }

  return `+${digits}`;
}

async function sendViaMsg91(to: string, message: string): Promise<SmsResult> {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;
  const senderId = process.env.MSG91_SENDER_ID;

  if (!authKey || !templateId) {
    return { success: false, provider: 'msg91', error: 'MSG91_AUTH_KEY or MSG91_TEMPLATE_ID not set' };
  }

  // MSG91 flow API: variables are injected into your DLT-approved template.
  // The keys below (##var##) must match what you registered on DLT.
  const res = await fetch('https://control.msg91.com/api/v5/flow/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      authkey: authKey,
    },
    body: JSON.stringify({
      template_id: templateId,
      sender: senderId,
      short_url: '0',
      recipients: [
        {
          mobiles: to.replace('+', ''), // MSG91 wants digits without +
          MESSAGE: message,
        },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data?.type === 'error') {
    return {
      success: false,
      provider: 'msg91',
      error: data?.message || `HTTP ${res.status}`,
    };
  }

  return { success: true, provider: 'msg91', messageId: data?.request_id };
}

async function sendViaFast2Sms(to: string, message: string): Promise<SmsResult> {
  const apiKey = process.env.FAST2SMS_API_KEY;
  const senderId = process.env.FAST2SMS_SENDER_ID;
  const messageId = process.env.FAST2SMS_MESSAGE_ID; // DLT template id

  if (!apiKey) {
    return { success: false, provider: 'fast2sms', error: 'FAST2SMS_API_KEY not set' };
  }

  const params = new URLSearchParams({
    route: 'dlt',
    sender_id: senderId || '',
    message: messageId || '',
    variables_values: message,
    numbers: to.replace('+91', '').replace('+', ''), // Fast2SMS wants bare 10-digit
    flash: '0',
  });

  const res = await fetch(`https://www.fast2sms.com/dev/bulkV2?${params.toString()}`, {
    method: 'GET',
    headers: { authorization: apiKey },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data?.return === false) {
    return {
      success: false,
      provider: 'fast2sms',
      error: data?.message || `HTTP ${res.status}`,
    };
  }

  return { success: true, provider: 'fast2sms', messageId: data?.request_id };
}

async function sendViaTwilio(to: string, message: string): Promise<SmsResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !token || !from) {
    return { success: false, provider: 'twilio', error: 'Twilio credentials not set' };
  }

  const body = new URLSearchParams({ To: to, From: from, Body: message });

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
    },
    body,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { success: false, provider: 'twilio', error: data?.message || `HTTP ${res.status}` };
  }

  return { success: true, provider: 'twilio', messageId: data?.sid };
}

export async function sendSms(rawPhone: string, message: string): Promise<SmsResult> {
  const provider = (process.env.SMS_PROVIDER || 'console').toLowerCase();

  const to = normalisePhone(rawPhone);
  if (!to) {
    return { success: false, provider, error: `Invalid phone number: ${rawPhone}` };
  }

  try {
    switch (provider) {
      case 'msg91':
        return await sendViaMsg91(to, message);
      case 'fast2sms':
        return await sendViaFast2Sms(to, message);
      case 'twilio':
        return await sendViaTwilio(to, message);
      case 'console':
      default:
        console.log('\n────────── SMS (dev mode, not actually sent) ──────────');
        console.log('To:     ', to);
        console.log('Message:', message);
        console.log('───────────────────────────────────────────────────────\n');
        return { success: true, provider: 'console', messageId: 'dev-' + Date.now() };
    }
  } catch (err: any) {
    return { success: false, provider, error: err?.message || 'Unknown SMS error' };
  }
}