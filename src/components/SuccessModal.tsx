"use client";
// src/components/SuccessModal.tsx

import { format } from "date-fns";
import type { AppointmentRow } from "@/lib/types";

interface Props {
  appointment: AppointmentRow;
  onClose: () => void;
}

export default function SuccessModal({ appointment, onClose }: Props) {
  const apptDate = new Date(appointment.appointmentAt);

  const fDate = format(apptDate, "d MMM yyyy");
  const fTime = format(apptDate, "h:mm a");

  const msg = encodeURIComponent(
    `Hello ${appointment.customerName}! 🌸\n\nYour appointment at Aphrodite Esthetics Clinic has been confirmed.\n\n` +
    `✨ Service: ${appointment.service}\n📅 Date: ${fDate}\n🕐 Time: ${fTime}\n\n` +
    `Please arrive 5 minutes early. If you need to reschedule, contact us at least 24 hours in advance.\n\n` +
    `We look forward to seeing you! 💖\n— The Aphrodite Team`
  );
  const cleanPhone = appointment.phoneNumber.replace(/\D/g, "");
  const waLink = `https://wa.me/${cleanPhone}?text=${msg}`;
  const smsLink = `sms:${appointment.phoneNumber}?body=${msg}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-[4px]"
      style={{ background: "rgba(45,30,22,0.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-[#fffcf8] border border-[#e8c5a8] rounded-[20px] max-w-[420px] w-full p-10 text-center"
        style={{ animation: "cardIn 0.45s cubic-bezier(.22,.68,0,1.15) both" }}
      >
        {/* Icon */}
        <div className="w-16 h-16 rounded-full bg-[#f0d9cc] border border-[#e8c5a8] flex items-center justify-center mx-auto mb-5 text-[#c9906a]">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
        </div>

        <h2 className="font-['Cormorant_Garamond'] text-[2rem] font-light text-[#2e2420] mb-2">
          You&rsquo;re Booked!
        </h2>
        <p className="text-[0.85rem] text-[#9e7b6c] leading-[1.7] mb-6">
          Thank you, <strong className="text-[#7a5c4e]">{appointment.customerName}</strong>. Your appointment at Aphrodite Esthetics Clinic has been confirmed.
        </p>

        {/* Details */}
        <div className="bg-[#fdf8f2] rounded-xl p-5 text-left mb-5 space-y-0">
          {[
            { label: "Service", value: appointment.service },
            { label: "Date",    value: fDate },
            { label: "Time",    value: fTime },
            { label: "Phone",   value: appointment.phoneNumber },
          ].map(({ label, value }, i, arr) => (
            <div
              key={label}
              className={`flex items-center gap-3 text-[0.85rem] text-[#7a5c4e] py-[0.35rem] ${i < arr.length - 1 ? "border-b border-[#e8c5a8]" : ""}`}
            >
              <span className="text-[0.68rem] tracking-[0.2em] uppercase text-[#9e7b6c] min-w-[65px]">{label}</span>
              <span className="font-normal text-[#2e2420]">{value}</span>
            </div>
          ))}
        </div>

        {/* Channel pills */}
        <p className="text-[0.75rem] tracking-[0.15em] uppercase text-[#9e7b6c] mb-3">
          Send Confirmation Via
        </p>
        <div className="flex gap-3 mb-5">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-[0.7rem] rounded-full text-[0.78rem] font-normal border transition-colors"
            style={{ background: "#e8f5e9", borderColor: "#81c784", color: "#2e7d32" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#c8e6c9")}
            onMouseLeave={e => (e.currentTarget.style.background = "#e8f5e9")}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp
          </a>
          <a
            href={smsLink}
            className="flex-1 flex items-center justify-center gap-2 py-[0.7rem] rounded-full text-[0.78rem] font-normal border transition-colors"
            style={{ background: "#f0d9cc", borderColor: "#e8c5a8", color: "#a0674a" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#e8c5a8")}
            onMouseLeave={e => (e.currentTarget.style.background = "#f0d9cc")}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
            SMS
          </a>
        </div>

        <button
          onClick={onClose}
          className="w-full py-[0.85rem] bg-transparent border border-[#e8c5a8] rounded-full font-['Jost'] text-[0.75rem] tracking-[0.25em] uppercase text-[#9e7b6c] hover:border-[#c9906a] hover:text-[#c9906a] transition-all"
        >
          Done
        </button>
      </div>

      <style jsx global>{`
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(30px) scale(0.95); }
          to   { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  );
}