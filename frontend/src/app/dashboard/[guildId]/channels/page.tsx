"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchChannels } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

const channelTypeMap: Record<number, string> = {
  0: "نصي",
  2: "صوتي",
  4: "Category"
};

export default function ChannelsPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [channels, setChannels] = useState<Array<{ id: string; name: string; type: number; parent_id?: string | null }>>([]);

  useEffect(() => {
    if (token) {
      fetchChannels(token, params.guildId).then(setChannels);
    }
  }, [token, params.guildId]);

  return (
    <SectionCard title="إدارة الرومات" eyebrow="Channels Management">
      <div className="mb-4 text-sm text-slate-400">
        يدعم المشروع إنشاء الرومات وحذفها وتعديل الاسم والنوع والصلاحيات ونقلها بين الـ Categories عبر الـ API.
      </div>
      <div className="space-y-3">
        {channels.map((channel) => (
          <div key={channel.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
            <div>
              <div className="text-white">#{channel.name}</div>
              <div className="text-xs text-slate-400">Parent: {channel.parent_id || "بدون"}</div>
            </div>
            <div className="text-sm text-cyan-300">{channelTypeMap[channel.type] || `Type ${channel.type}`}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

