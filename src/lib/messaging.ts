// src/lib/messaging.ts
// Handles WhatsApp (primary) and SMS (fallback) via Twilio.
// When Twilio credentials are not configured, logs the message to console (simulation mode).

import twilio from "twilio";

interface SendResult {
  success: boolean;
  sid?: string;
  simulated?: boolean;
  error?: string;
  channel: "whatsapp" | "sms" | "simulated";
}

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (
    !sid ||
    !token ||
    sid.startsWith("ACxxx") ||
    token === "your_auth_token_here"
  ) {
    return null; // simulation mode
  }

  return twilio(sid, token);
}

export function buildConfirmationMessage(
  customerName: string,
  service: string,
  appointmentAt: Date
): string {
  const dateStr = appointmentAt.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = appointmentAt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    `Hello ${customerName}! 👋\n\n` +
    `Your appointment has been confirmed.\n\n` +
    `Service: ${service}\n` +
    `Date: ${dateStr}\n` +
    `Time: ${timeStr}\n\n` +
    `If you need to reschedule or cancel, please contact us at least 24 hours in advance.\n\n` +
    `— Aphrodite Esthetics Clinic`
  );
}

export function buildReminderMessage(
  customerName: string,
  service: string,
  appointmentAt: Date
): string {
  const timeStr = appointmentAt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    `Hi ${customerName}! ⏰\n\n` +
    `Reminder: Your appointment is coming up in less than 1 hour.\n\n` +
    `Service: ${service}\n` +
    `Time: ${timeStr}\n\n` +
    `We'll see you soon!\n\n` +
    `— Aphrodite Esthetics Clinic`
  );
}

/** Strip spaces and ensure a clean E.164 number like +918980527199 */
function sanitizeNumber(to: string): string {
  return to.replace(/^whatsapp:/, "").replace(/\s+/g, "");
}

export async function sendWhatsApp(
  to: string,
  body: string
): Promise<SendResult> {
  const client = getClient();
  const cleanNumber = sanitizeNumber(to);

  // ── SIMULATION MODE ──────────────────────────────────────────
  if (!client) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📱 [SIMULATED WhatsApp Message]");
    console.log(`To:      whatsapp:${cleanNumber}`);
    console.log(`From:    ${process.env.TWILIO_WHATSAPP_FROM}`);
    console.log(`Message:\n${body}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    return { success: true, simulated: true, channel: "simulated" };
  }

  // ── REAL WHATSAPP SEND ────────────────────────────────────────
  try {
    const message = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: `whatsapp:${cleanNumber}`,
      body,
    });
    console.log(`✅ WhatsApp sent — SID: ${message.sid}`);
    return { success: true, sid: message.sid, channel: "whatsapp" };
  } catch (err: any) {
    console.error("WhatsApp send failed:", err.message);
    // ── FALLBACK TO SMS ────────────────────────────────────────
    return sendSMS(cleanNumber, body);
  }
}

export async function sendSMS(to: string, body: string): Promise<SendResult> {
  const client = getClient();
  const cleanNumber = sanitizeNumber(to);

  // ── SIMULATION MODE ──────────────────────────────────────────
  if (!client) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📱 [SIMULATED SMS Message]");
    console.log(`To:      ${cleanNumber}`);
    console.log(`From:    ${process.env.TWILIO_SMS_FROM}`);
    console.log(`Message:\n${body}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    return { success: true, simulated: true, channel: "simulated" };
  }

  // ── REAL SMS SEND ─────────────────────────────────────────────
  try {
    const message = await client.messages.create({
      from: process.env.TWILIO_SMS_FROM!,
      to: cleanNumber,
      body,
    });
    console.log(`✅ SMS sent — SID: ${message.sid}`);
    return { success: true, sid: message.sid, channel: "sms" };
  } catch (err: any) {
    console.error("SMS send failed:", err.message);
    return { success: false, error: err.message, channel: "sms" };
  }
}

export async function sendMessage(
  to: string,
  body: string
): Promise<SendResult> {
  const useWhatsApp = process.env.USE_WHATSAPP === "true";
  if (useWhatsApp) {
    return sendWhatsApp(to, body);
  }
  return sendSMS(to, body);
}