"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchTickets } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

export default function TicketsPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [tickets, setTickets] = useState<Array<{ _id: string; channelId: string; openerName: string; status: string; createdAt: string }>>([]);

  useEffect(() => {
    if (token) {
      fetchTickets(token, params.guildId).then(setTickets);
    }
  }, [token, params.guildId]);

  return (
    <SectionCard title="Ticket System" eyebrow="Open • Close • Transcript">
      <div className="mb-4 text-sm text-slate-400">
        البوت يدعم زر فتح تذكرة، إنشاء روم خاص، إضافة المشرفين، الإغلاق، وحفظ transcript داخل قاعدة البيانات.
      </div>
      <div className="space-y-3">
        {tickets.map((ticket) => (
          <div key={ticket._id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
            <div>
              <div className="text-white">{ticket.openerName}</div>
              <div className="text-xs text-slate-400">
                {ticket.channelId} • {new Date(ticket.createdAt).toLocaleString("ar-SA")}
              </div>
            </div>
            <div className={`rounded-full px-3 py-1 text-sm ${ticket.status === "open" ? "bg-emerald-400/15 text-emerald-200" : "bg-slate-400/15 text-slate-200"}`}>
              {ticket.status}
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
