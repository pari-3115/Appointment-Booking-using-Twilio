// src/lib/types.ts

export interface AppointmentRow {
  id: string;
  customerName: string;
  phoneNumber: string;
  appointmentAt: string; // ISO string (serialized from Date)
  service: string;
  notes: string | null;
  confirmationSent: boolean;
  confirmationSentAt: string | null;
  reminderSent: boolean;
  reminderSentAt: string | null;
  createdAt: string;
}

export interface CreateAppointmentPayload {
  customerName: string;
  phoneNumber: string;
  appointmentAt: string; // ISO string
  service: string;
  notes?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
