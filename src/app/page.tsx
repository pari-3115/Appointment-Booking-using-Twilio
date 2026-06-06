"use client";
// src/app/page.tsx

import { useState } from "react";
import BookingForm from "@/components/BookingForm";
import AppointmentsDashboard from "@/components/AppointmentsDashboard";
import SuccessModal from "@/components/SuccessModal";
import type { AppointmentRow } from "@/lib/types";

export default function Home() {
  const [latestAppointment, setLatestAppointment] = useState<AppointmentRow | null>(null);
  const [showModal, setShowModal] = useState(false);

  function handleSuccess(appt: AppointmentRow) {
    setLatestAppointment(appt);
    setShowModal(true);
  }

  return (
    <>
      {/* ── Background ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: "#fdf8f2",
          backgroundImage: `
            radial-gradient(ellipse 80% 60% at 10% 10%, rgba(201,144,106,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 90% 90%, rgba(240,217,204,0.25) 0%, transparent 60%)
          `,
        }}
      />

      <div className="relative z-10 min-h-screen font-['Jost'] font-light text-[#2e2420]">

        {/* ── Header ── */}
        <header
          className="text-center px-6 pt-16 pb-8"
          style={{ animation: "fadeUp 0.7s ease 0.05s both" }}
        >
          {/* Flourish */}
          <div className="flex items-center justify-center gap-4 mb-5">
            <span className="h-px w-16" style={{ background: "linear-gradient(to right, transparent, #c9906a)" }} />
            <div className="w-[46px] h-[46px] rounded-full border border-[#e8c5a8] flex items-center justify-center text-[#c9906a]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
              </svg>
            </div>
            <span className="h-px w-16" style={{ background: "linear-gradient(to left, transparent, #c9906a)" }} />
          </div>

          <h1 className="font-['Cormorant_Garamond'] font-light tracking-[0.12em] text-[#2e2420] leading-[1.1]"
              style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)" }}>
            <span className="text-[#c9906a] italic">Aphrodite</span> Esthetics Clinic
          </h1>
          <p className="text-[0.78rem] tracking-[0.35em] uppercase text-[#9e7b6c] mt-2 font-normal">
            Luxury Skincare &amp; Beauty Treatments
          </p>
        </header>

        {/* ── Main layout ── */}
        <main className="max-w-6xl mx-auto px-4 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-[480px_1fr] gap-8 items-start">

            {/* ── Booking Form ── */}
            <div>
              <p className="text-center font-['Cormorant_Garamond'] text-[1.55rem] font-light italic text-[#7a5c4e] mb-1">
                Book Your Appointment
              </p>
              {/* Section divider */}
              <div className="flex items-center justify-center gap-3 mb-6">
                <span className="flex-1 h-px bg-[#e8c5a8] max-w-[100px]" />
                <span className="w-[5px] h-[5px] rounded-full bg-[#c9906a]" />
                <span className="flex-1 h-px bg-[#e8c5a8] max-w-[100px]" />
              </div>

              <div
                className="bg-[#fffcf8] border border-[#e8c5a8] rounded-[20px] px-8 py-10 relative overflow-hidden"
              >
                {/* Decorative circle */}
                <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(201,144,106,0.08), transparent 70%)" }} />
                <BookingForm onSuccess={handleSuccess} />
              </div>
            </div>

            {/* ── Dashboard ── */}
            <div className="bg-[#fffcf8] border border-[#e8c5a8] rounded-[20px] px-8 py-10">
              <AppointmentsDashboard latestAppointment={latestAppointment} />
            </div>

          </div>
        </main>

        {/* ── Footer ── */}
        <footer className="text-center pb-8 text-[0.72rem] tracking-[0.15em] text-[#e8c5a8]">
          &copy; 2025 Aphrodite Esthetics Clinic &nbsp;·&nbsp; by Pari Yadav
        </footer>
      </div>

      {/* ── Success Modal ── */}
      {showModal && latestAppointment && (
        <SuccessModal
          appointment={latestAppointment}
          onClose={() => setShowModal(false)}
        />
      )}

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@300;400;500&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: none; }
        }
      `}</style>
    </>
  );
}