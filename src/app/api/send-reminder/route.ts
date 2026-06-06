// src/app/api/send-reminder/route.ts
//
// BONUS endpoint — sends reminder messages for appointments within 1 hour.
//
// Call this on a schedule:
//   • Vercel Cron: add to vercel.json (see README)
//   • External cron (cron-job.org, GitHub Actions): GET/POST this URL every 5–10 minutes
//   • Protected by CRON_SECRET header to prevent public abuse
//
// Logic:
//   1. Find all appointments where appointmentAt is between NOW and NOW+60min
//   2. Skip any that already had a reminder sent
//   3. Send WhatsApp/SMS reminder
//   4. Mark reminderSent = true

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMessage, buildReminderMessage } from "@/lib/messaging";
import type { ApiResponse } from "@/lib/types";

export async function POST(req: NextRequest) {
  // ── Auth check ──────────────────────────────────────────────
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  return runReminderCheck();
}

// Also support GET for Vercel Cron (which sends GET with Authorization header)
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // Allow both x-cron-secret and Bearer token patterns
  const isAuthorized =
    req.headers.get("x-cron-secret") === cronSecret ||
    authHeader === `Bearer ${cronSecret}`;

  if (!isAuthorized) {
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  return runReminderCheck();
}

async function runReminderCheck() {
  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);

  console.log(`[send-reminder] Checking window: ${now.toISOString()} → ${inOneHour.toISOString()}`);

  try {
    // Find appointments within the next hour that haven't been reminded yet
    const upcoming = await prisma.appointment.findMany({
      where: {
        appointmentAt: {
          gte: now,
          lte: inOneHour,
        },
        reminderSent: false,
      },
    });

    console.log(`[send-reminder] Found ${upcoming.length} appointment(s) needing reminders.`);

    const results = await Promise.allSettled(
      upcoming.map(async (appt) => {
        const body = buildReminderMessage(
          appt.customerName,
          appt.service,
          appt.appointmentAt
        );

        const sendResult = await sendMessage(appt.phoneNumber, body);

        // Mark as sent regardless of success (to avoid repeated attempts)
        await prisma.appointment.update({
          where: { id: appt.id },
          data: {
            reminderSent: true,
            reminderSentAt: new Date(),
            reminderSid: sendResult.sid ?? null,
          },
        });

        return {
          id: appt.id,
          customer: appt.customerName,
          channel: sendResult.channel,
          success: sendResult.success,
        };
      })
    );

    const summary = results.map((r) =>
      r.status === "fulfilled" ? r.value : { error: r.reason }
    );

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        checked: upcoming.length,
        processed: summary,
        timestamp: now.toISOString(),
      },
    });
  } catch (err: any) {
    console.error("[send-reminder] Error:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
