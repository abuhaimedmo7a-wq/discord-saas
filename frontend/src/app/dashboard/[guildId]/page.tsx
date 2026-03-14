"use client";

import { useEffect, useState } from "react";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityLineChart } from "@/components/charts/activity-line-chart";
import { fetchDashboard } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { DashboardResponse } from "@/lib/types";

export default function GuildOverviewPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);

  useEffect(() => {
    if (token) {
      fetchDashboard(token, params.guildId).then(setData);
    }
  }, [token, params.guildId]);

  if (!data) {
    return <div className="glass-panel rounded-3xl p-6">جاري تحميل البيانات...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="عدد الأعضاء" value={data.guild.stats.memberCount} hint="إجمالي أعضاء السيرفر" />
        <StatCard title="المتصلون الآن" value={data.guild.stats.onlineCount} hint="قابل للتحديث من البوت" />
        <StatCard title="التذاكر المفتوحة" value={data.activeTickets} hint="منظومة Tickets" />
        <StatCard title="السحوبات النشطة" value={data.activeGiveaways} hint="منظومة Giveaway" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr,0.7fr]">
        <SectionCard title="إحصائيات النشاط" eyebrow={data.guild.name}>
          <ActivityLineChart
            labels={data.snapshots.map((item) => item.dateKey.slice(5))}
            messages={data.snapshots.map((item) => item.messageCount)}
            activeUsers={data.snapshots.map((item) => item.activeUsers)}
          />
        </SectionCard>

        <SectionCard title="آخر العمليات" eyebrow="Activity Feed">
          <ActivityFeed logs={data.recentLogs} />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr,1fr]">
        <SectionCard title="أفضل الأعضاء" eyebrow="Leaderboard Snapshot">
          <div className="space-y-3">
            {data.topMembers.map((member, index) => (
              <div key={member.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                <div>
                  <div className="font-medium text-white">
                    {index + 1}. {member.username}
                  </div>
                  <div className="text-sm text-slate-400">
                    Level {member.level} • {member.messageCount} رسالة
                  </div>
                </div>
                <div className="text-sm text-amber-300">{member.coins} Coins</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="نظرة تشغيلية" eyebrow="Server Snapshot">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
              <div className="mb-2 text-sm text-slate-400">الفريق</div>
              <div className="font-[var(--font-changa)] text-3xl text-white">{data.teamCount}</div>
            </div>
            <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
              <div className="mb-2 text-sm text-slate-400">عناصر المتجر</div>
              <div className="font-[var(--font-changa)] text-3xl text-white">{data.storeItems.length}</div>
            </div>
            <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
              <div className="mb-2 text-sm text-slate-400">القنوات</div>
              <div className="font-[var(--font-changa)] text-3xl text-white">{data.guild.stats.channelCount}</div>
            </div>
            <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
              <div className="mb-2 text-sm text-slate-400">الأدوار</div>
              <div className="font-[var(--font-changa)] text-3xl text-white">{data.guild.stats.roleCount}</div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

