"use client";

import { useEffect, useState } from "react";
import { ActivityHeatmap } from "@/components/charts/activity-heatmap";
import { ActivityLineChart } from "@/components/charts/activity-line-chart";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchAnalytics } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { AnalyticsResponse } from "@/lib/types";

export default function AnalyticsPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    if (token) {
      fetchAnalytics(token, params.guildId).then(setAnalytics);
    }
  }, [token, params.guildId]);

  if (!analytics) {
    return <div className="glass-panel rounded-3xl p-6">جاري تحليل النشاط...</div>;
  }

  return (
    <div className="space-y-6">
      <SectionCard title="النشاط اليومي" eyebrow="Chart.js">
        <ActivityLineChart
          labels={analytics.dailyMessages.map((item) => item.date.slice(5))}
          messages={analytics.dailyMessages.map((item) => item.messages)}
          activeUsers={analytics.dailyMessages.map((item) => item.activeUsers)}
        />
      </SectionCard>

      <SectionCard title="Heatmap النشاط" eyebrow="24 ساعة">
        <ActivityHeatmap items={analytics.heatmap} />
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="أكثر الرومات نشاطاً" eyebrow="Top Channels">
          <div className="space-y-3">
            {analytics.topChannels.map((channel) => (
              <div key={channel.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                <span className="text-white">{channel.name}</span>
                <span className="text-cyan-300">{channel.count} رسالة</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="أكثر الأعضاء نشاطاً" eyebrow="Top Members">
          <div className="space-y-3">
            {analytics.topMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                <div>
                  <div className="text-white">{member.username}</div>
                  <div className="text-sm text-slate-400">Level {member.level}</div>
                </div>
                <div className="text-emerald-300">{member.count} رسالة</div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
