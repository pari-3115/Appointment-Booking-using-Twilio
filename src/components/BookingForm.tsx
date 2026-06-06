"use client";
// src/components/BookingForm.tsx

import { useState } from "react";
import type { AppointmentRow } from "@/lib/types";

interface Props {
  onSuccess: (appt: AppointmentRow) => void;
}

const SERVICES = [
  "Signature Facial",
  "Deep Cleansing Facial",
  "Anti-Aging Treatment",
  "Chemical Peel",
  "Microdermabrasion",
  "LED Light Therapy",
  "Hydra Facial",
  "Eyebrow Shaping & Tinting",
  "Full Body Waxing",
  "Lash Lift & Tint",
];

const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91", label: "+91" },
  { flag: "🇺🇸", code: "+1",  label: "+1"  },
  { flag: "🇬🇧", code: "+44", label: "+44" },
  { flag: "🇦🇪", code: "+971",label: "+971"},
  { flag: "🇦🇺", code: "+61", label: "+61" },
  { flag: "🇸🇬", code: "+65", label: "+65" },
  { flag: "🇲🇾", code: "+60", label: "+60" },
  { flag: "🇿🇦", code: "+27", label: "+27" },
];

export default function BookingForm({ onSuccess }: Props) {
  const [form, setForm] = useState({
    customerName: "",
    phoneNumber: "",
    countryCode: "+91",
    appointmentDate: "",
    appointmentTime: "",
    service: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const today = new Date().toISOString().split("T")[0];

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError(null);
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.customerName.trim()) errs.customerName = "Please enter your name.";
    if (!form.phoneNumber.trim() || !/^\d{6,15}$/.test(form.phoneNumber.replace(/\s/g, "")))
      errs.phoneNumber = "Please enter a valid phone number.";
    if (!form.appointmentDate) errs.appointmentDate = "Please pick a date.";
    if (!form.appointmentTime) errs.appointmentTime = "Please pick a time.";
    if (!form.service) errs.service = "Please choose a service.";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }

    setLoading(true);
    setError(null);

    const fullPhone = `${form.countryCode}${form.phoneNumber.replace(/\s/g, "")}`;
    const appointmentAt = new Date(`${form.appointmentDate}T${form.appointmentTime}`).toISOString();

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          phoneNumber: fullPhone,
          appointmentAt,
          service: form.service,
          notes: form.notes.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) { setError(json.error || "Something went wrong."); return; }

      onSuccess(json.data.appointment);
      setForm({ customerName: "", phoneNumber: "", countryCode: "+91", appointmentDate: "", appointmentTime: "", service: "", notes: "" });
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputBase =
    "w-full bg-[#fdf8f2] border border-[#e8c5a8] rounded-[10px] px-3 py-[0.75rem] pl-10 font-[Jost] text-[0.95rem] font-light text-[#2e2420] outline-none transition-all duration-200 focus:border-[#c9906a] focus:bg-white placeholder:text-[#e8c5a8] appearance-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>

      {/* Customer Name */}
      <div className="field-animate" style={{ animationDelay: "0.1s" }}>
        <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
          Full Name <span className="text-[#c9906a]">*</span>
        </label>
        <div className="relative">
          <UserIcon />
          <input
            type="text"
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            placeholder="Your full name"
            className={`${inputBase} ${fieldErrors.customerName ? "!border-red-400" : ""}`}
          />
        </div>
        {fieldErrors.customerName && <p className="text-[0.72rem] text-red-500 mt-1">{fieldErrors.customerName}</p>}
      </div>

      {/* Phone */}
      <div className="field-animate" style={{ animationDelay: "0.18s" }}>
        <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
          Phone Number <span className="text-[#c9906a]">*</span>
        </label>
        <div className="flex gap-2">
          <select
            name="countryCode"
            value={form.countryCode}
            onChange={handleChange}
            className="bg-[#fdf8f2] border border-[#e8c5a8] rounded-[10px] px-3 pr-7 font-[Jost] text-[0.9rem] font-light text-[#2e2420] outline-none transition-all focus:border-[#c9906a] appearance-none cursor-pointer min-w-[80px]"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23c9906a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center" }}
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>{c.flag} {c.label}</option>
            ))}
          </select>
          <div className="relative flex-1">
            <PhoneIcon />
            <input
              type="tel"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="Phone number"
              className={`${inputBase} ${fieldErrors.phoneNumber ? "!border-red-400" : ""}`}
            />
          </div>
        </div>
        {fieldErrors.phoneNumber && <p className="text-[0.72rem] text-red-500 mt-1">{fieldErrors.phoneNumber}</p>}
      </div>

      {/* Date + Time */}
      <div className="grid grid-cols-2 gap-4 field-animate" style={{ animationDelay: "0.26s" }}>
        <div>
          <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
            Date <span className="text-[#c9906a]">*</span>
          </label>
          <div className="relative">
            <CalIcon />
            <input
              type="date"
              name="appointmentDate"
              value={form.appointmentDate}
              min={today}
              onChange={handleChange}
              className={`${inputBase} ${fieldErrors.appointmentDate ? "!border-red-400" : ""}`}
            />
          </div>
          {fieldErrors.appointmentDate && <p className="text-[0.72rem] text-red-500 mt-1">{fieldErrors.appointmentDate}</p>}
        </div>
        <div>
          <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
            Time <span className="text-[#c9906a]">*</span>
          </label>
          <div className="relative">
            <ClockIcon />
            <input
              type="time"
              name="appointmentTime"
              value={form.appointmentTime}
              onChange={handleChange}
              className={`${inputBase} ${fieldErrors.appointmentTime ? "!border-red-400" : ""}`}
            />
          </div>
          {fieldErrors.appointmentTime && <p className="text-[0.72rem] text-red-500 mt-1">{fieldErrors.appointmentTime}</p>}
        </div>
      </div>

      {/* Service */}
      <div className="field-animate" style={{ animationDelay: "0.34s" }}>
        <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
          Service <span className="text-[#c9906a]">*</span>
        </label>
        <div className="relative">
          <SparkleIcon />
          <select
            name="service"
            value={form.service}
            onChange={handleChange}
            className={`${inputBase} cursor-pointer ${fieldErrors.service ? "!border-red-400" : ""}`}
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='7'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23c9906a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center", paddingRight: "2.5rem" }}
          >
            <option value="" disabled>Select a treatment</option>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {fieldErrors.service && <p className="text-[0.72rem] text-red-500 mt-1">{fieldErrors.service}</p>}
      </div>

      {/* Notes */}
      <div className="field-animate" style={{ animationDelay: "0.42s" }}>
        <label className="block text-[0.7rem] tracking-[0.28em] uppercase text-[#9e7b6c] font-normal mb-[0.55rem]">
          Special Requests
        </label>
        <div className="relative">
          <NoteIcon />
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={3}
            placeholder="Allergies, skin concerns, preferences…"
            className={`${inputBase} resize-none pt-3`}
          />
        </div>
      </div>

      {/* Info note */}
      <div className="field-animate flex items-start gap-3 bg-[#f0d9cc] border-l-2 border-[#c9906a] rounded-lg px-4 py-3 text-[0.8rem] text-[#7a5c4e] leading-relaxed" style={{ animationDelay: "0.5s" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="flex-shrink-0 mt-[1px]"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>Your confirmation will be sent via <strong>WhatsApp</strong> to the number provided above.</span>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-[#c9906a] hover:bg-[#a0674a] text-white rounded-full font-[Jost] text-[0.8rem] font-normal tracking-[0.3em] uppercase transition-all duration-200 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        )}
        {loading ? "Booking…" : "Confirm My Appointment"}
      </button>

      <style jsx>{`
        .field-animate {
          opacity: 0;
          transform: translateY(16px);
          animation: fieldIn 0.5s ease forwards;
        }
        @keyframes fieldIn {
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </form>
  );
}

// ── Icons ────────────────────────────────────────────────────────
function UserIcon() {
  return <svg className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>;
}
function PhoneIcon() {
  return <svg className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18.01"/></svg>;
}
function CalIcon() {
  return <svg className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}
function ClockIcon() {
  return <svg className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>;
}
function SparkleIcon() {
  return <svg className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 2a7 7 0 0 1 7 7c0 4-3 6-5 8l-2 2-2-2c-2-2-5-4-5-8a7 7 0 0 1 7-7z"/></svg>;
}
function NoteIcon() {
  return <svg className="absolute left-[14px] top-[14px] text-[#e8c5a8] pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}