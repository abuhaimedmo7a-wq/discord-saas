"use client";

import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchEconomy } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

export default function EconomyPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchEconomy>> | null>(null);

  useEffect(() => {
    if (token) {
      fetchEconomy(token, params.guildId).then(setData);
    }
  }, [token, params.guildId]);

  if (!data) {
    return <div className="glass-panel rounded-3xl p-6">جاري تحميل نظام الاقتصاد...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <SectionCard title={`${data.dailyReward} ${data.currencyName}`} eyebrow="Daily Reward">
          <div className="text-sm text-slate-400">المكافأة اليومية للأعضاء.</div>
        </SectionCard>
        <SectionCard title={`${data.weeklyReward} ${data.currencyName}`} eyebrow="Weekly Reward">
          <div className="text-sm text-slate-400">المكافأة الأسبوعية للأعضاء.</div>
        </SectionCard>
        <SectionCard title={`${data.storeItems.length}`} eyebrow="Server Store">
          <div className="text-sm text-slate-400">عدد عناصر المتجر الحالية.</div>
        </SectionCard>
      </div>

      <SectionCard title="Leaderboard" eyebrow="Recharts">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.leaderboard}>
              <XAxis dataKey="username" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="coins" fill="#fbbf24" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <SectionCard title="Server Store" eyebrow="Store Items">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.storeItems.map((item) => (
            <div key={item._id} className="rounded-3xl border border-white/5 bg-white/5 p-5">
              <div className="mb-2 font-[var(--font-changa)] text-xl text-white">{item.name}</div>
              <div className="mb-3 text-sm text-slate-400">{item.description}</div>
              <div className="text-amber-300">{item.price} {data.currencyName}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

