"use client";
// src/components/AppointmentsDashboard.tsx

import { useState, useEffect, useCallback } from "react";
import { formatDistanceToNow, format, isPast, isWithinInterval, addHours } from "date-fns";
import type { AppointmentRow } from "@/lib/types";
import clsx from "clsx";

interface Props {
  latestAppointment?: AppointmentRow | null;
}

type Filter = "all" | "upcoming" | "past";

export default function AppointmentsDashboard({ latestAppointment }: Props) {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      const res = await fetch("/api/appointments");
      const json = await res.json();
      if (json.success) { setAppointments(json.data); setLastFetched(new Date()); }
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);
  useEffect(() => {
    const t = setInterval(fetchAppointments, 30_000);
    return () => clearInterval(t);
  }, [fetchAppointments]);
  useEffect(() => {
    if (!latestAppointment) return;
    setAppointments((prev) => {
      const exists = prev.some((a) => a.id === latestAppointment.id);
      return exists ? prev : [latestAppointment, ...prev];
    });
  }, [latestAppointment]);

  const filtered = appointments.filter((a) => {
    const d = new Date(a.appointmentAt);
    if (filter === "upcoming") return !isPast(d);
    if (filter === "past") return isPast(d);
    return true;
  });

  function getStatusBadge(a: AppointmentRow) {
    const d = new Date(a.appointmentAt);
    const now = new Date();
    if (isPast(d)) return <Badge color="gray">Completed</Badge>;
    if (isWithinInterval(d, { start: now, end: addHours(now, 1) }))
      return <Badge color="amber" pulse>Within 1 hour</Badge>;
    return <Badge color="green">Upcoming</Badge>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-['Cormorant_Garamond'] text-[1.4rem] font-light italic text-[#7a5c4e]">
            All Appointments
          </h2>
          <span className="text-xs bg-[#f0d9cc] text-[#a0674a] font-medium px-2.5 py-0.5 rounded-full border border-[#e8c5a8]">
            {appointments.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter tabs */}
          <div className="flex rounded-full border border-[#e8c5a8] overflow-hidden text-[0.7rem]">
            {(["all", "upcoming", "past"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                  "px-4 py-1.5 capitalize tracking-[0.1em] transition-colors",
                  filter === f
                    ? "bg-[#c9906a] text-white"
                    : "bg-transparent text-[#9e7b6c] hover:bg-[#fdf8f2]"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={fetchAppointments}
            className="text-[0.7rem] tracking-[0.1em] uppercase text-[#c9906a] hover:text-[#a0674a] transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Last fetched */}
      {lastFetched && (
        <p className="text-[0.72rem] text-[#c4a48e] tracking-wide">
          Live · Updated {formatDistanceToNow(lastFetched, { addSuffix: true })}
        </p>
      )}

      {/* Divider */}
      <div className="h-px bg-[#e8c5a8]" />

      {/* Content */}
      {loading ? (
        <div className="text-center py-16 text-[#c4a48e] text-sm">Loading appointments…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-[#c4a48e] text-sm font-['Cormorant_Garamond'] text-lg italic">
          {filter === "all" ? "No appointments yet." : `No ${filter} appointments.`}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e8c5a8]">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-[#fdf8f2] border-b border-[#e8c5a8]">
                {["Customer", "Phone", "Service", "Appointment", "Status", "Confirmation", "Reminder"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[0.65rem] tracking-[0.25em] uppercase text-[#9e7b6c] font-normal whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e0d2]">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#fdf8f2] transition-colors">
                  <td className="px-4 py-3.5 font-medium text-[#2e2420] whitespace-nowrap">{a.customerName}</td>
                  <td className="px-4 py-3.5 text-[#9e7b6c] font-mono text-xs">{a.phoneNumber}</td>
                  <td className="px-4 py-3.5 text-[#7a5c4e]">{a.service}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="text-[#2e2420]">{format(new Date(a.appointmentAt), "MMM d, yyyy")}</div>
                    <div className="text-[#9e7b6c] text-xs">{format(new Date(a.appointmentAt), "h:mm a")}</div>
                  </td>
                  <td className="px-4 py-3.5">{getStatusBadge(a)}</td>
                  <td className="px-4 py-3.5">
                    {a.confirmationSent
                      ? <Badge color="green">✓ Sent</Badge>
                      : <Badge color="red">✗ Not sent</Badge>}
                  </td>
                  <td className="px-4 py-3.5">
                    {a.reminderSent
                      ? <Badge color="green">✓ Sent</Badge>
                      : <Badge color="gray">Pending</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Badge({ color, pulse, children }: { color: "green"|"amber"|"gray"|"red"; pulse?: boolean; children: React.ReactNode }) {
  const styles = {
    green: "bg-[#e8f5e9] text-[#2e7d32] border-[#a5d6a7]",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    gray:  "bg-[#f5ede0] text-[#9e7b6c] border-[#e8c5a8]",
    red:   "bg-red-50 text-red-500 border-red-200",
  };
  return (
    <span className={clsx("inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.7rem] tracking-wide border whitespace-nowrap", styles[color], pulse && "animate-pulse")}>
      {children}
    </span>
  );
}