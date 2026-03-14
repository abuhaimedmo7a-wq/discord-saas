"use client";

import { useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { runAiAdmin, runAiChat, runAiEvent } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

export default function AiPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [chatPrompt, setChatPrompt] = useState("كيف أفعّل نظام الاقتصاد؟");
  const [adminPrompt, setAdminPrompt] = useState("من أكثر عضو نشاط؟");
  const [chatResult, setChatResult] = useState("");
  const [adminResult, setAdminResult] = useState("");
  const [eventResult, setEventResult] = useState("");

  return (
    <div className="space-y-6">
      <SectionCard title="AI Chat Assistant" eyebrow="للأعضاء">
        <div className="space-y-4">
          <textarea
            value={chatPrompt}
            onChange={(event) => setChatPrompt(event.target.value)}
            className="min-h-32 w-full rounded-3xl border border-white/10 bg-white/5 p-4 text-white outline-none"
          />
          <button
            type="button"
            onClick={async () => {
              if (!token) return;
              const result = await runAiChat(token, params.guildId, chatPrompt);
              setChatResult(result.reply);
            }}
            className="rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950"
          >
            توليد الرد
          </button>
          {chatResult ? <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-slate-200">{chatResult}</div> : null}
        </div>
      </SectionCard>

      <SectionCard title="AI Admin Assistant" eyebrow="للمشرفين">
        <div className="space-y-4">
          <textarea
            value={adminPrompt}
            onChange={(event) => setAdminPrompt(event.target.value)}
            className="min-h-32 w-full rounded-3xl border border-white/10 bg-white/5 p-4 text-white outline-none"
          />
          <button
            type="button"
            onClick={async () => {
              if (!token) return;
              const result = await runAiAdmin(token, params.guildId, adminPrompt);
              setAdminResult(`${result.intent}\n${result.answer}`);
            }}
            className="rounded-2xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950"
          >
            تحليل الأمر الإداري
          </button>
          {adminResult ? <div className="whitespace-pre-line rounded-2xl border border-white/5 bg-white/5 p-4 text-slate-200">{adminResult}</div> : null}
        </div>
      </SectionCard>

      <SectionCard title="AI Events System" eyebrow="فعاليات ذكية">
        <button
          type="button"
          onClick={async () => {
            if (!token) return;
            const result = await runAiEvent(token, params.guildId);
            setEventResult(`${result.eventPlan.title}\n${result.eventPlan.announcement}`);
          }}
          className="rounded-2xl bg-amber-300 px-5 py-3 font-semibold text-slate-950"
        >
          إنشاء فعالية مقترحة
        </button>
        {eventResult ? <div className="mt-4 whitespace-pre-line rounded-2xl border border-white/5 bg-white/5 p-4 text-slate-200">{eventResult}</div> : null}
      </SectionCard>
    </div>
  );
}

