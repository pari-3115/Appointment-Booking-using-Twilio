// src/app/api/appointments/route.ts
// POST  — Create a new appointment and send WhatsApp/SMS confirmation
// GET   — Return all appointments for the dashboard (newest first)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  sendMessage,
  buildConfirmationMessage,
} from "@/lib/messaging";
import type { CreateAppointmentPayload, ApiResponse } from "@/lib/types";

// ─── POST /api/appointments ────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body: CreateAppointmentPayload = await req.json();

    // ── Validation ──────────────────────────────────────────────
    const { customerName, phoneNumber, appointmentAt, service, notes } = body;

    if (!customerName?.trim()) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Customer name is required." },
        { status: 400 }
      );
    }
    if (!phoneNumber?.trim()) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Phone number is required." },
        { status: 400 }
      );
    }
    if (!appointmentAt) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Appointment date/time is required." },
        { status: 400 }
      );
    }
    if (!service?.trim()) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Service is required." },
        { status: 400 }
      );
    }

    const apptDate = new Date(appointmentAt);
    if (isNaN(apptDate.getTime())) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid appointment date/time." },
        { status: 400 }
      );
    }

    // ── Save to database ────────────────────────────────────────
    const appointment = await prisma.appointment.create({
      data: {
        customerName: customerName.trim(),
        phoneNumber: phoneNumber.trim(),
        appointmentAt: apptDate,
        service: service.trim(),
        notes: notes?.trim() || null,
      },
    });

    // ── Send confirmation message ───────────────────────────────
    const messageBody = buildConfirmationMessage(
      appointment.customerName,
      appointment.service,
      appointment.appointmentAt
    );

    const sendResult = await sendMessage(appointment.phoneNumber, messageBody);

    // Update record with send status
    const updated = await prisma.appointment.update({
      where: { id: appointment.id },
      data: {
        confirmationSent: sendResult.success,
        confirmationSentAt: sendResult.success ? new Date() : null,
        confirmationSid: sendResult.sid ?? null,
      },
    });

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          appointment: updated,
          messageSent: sendResult.success,
          messageChannel: sendResult.channel,
          simulated: sendResult.simulated ?? false,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[POST /api/appointments]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}

// ─── GET /api/appointments ─────────────────────────────────────────────────
export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json<ApiResponse>({ success: true, data: appointments });
  } catch (err: any) {
    console.error("[GET /api/appointments]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Failed to fetch appointments." },
      { status: 500 }
    );
  }
}
