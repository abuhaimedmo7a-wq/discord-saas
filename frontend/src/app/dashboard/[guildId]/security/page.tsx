"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchSecurity } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { SecuritySettings } from "@/lib/types";

export default function SecurityPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [security, setSecurity] = useState<SecuritySettings | null>(null);

  useEffect(() => {
    if (token) {
      fetchSecurity(token, params.guildId).then(setSecurity);
    }
  }, [token, params.guildId]);

  if (!security) {
    return <div className="glass-panel rounded-3xl p-6">جاري تحميل إعدادات الحماية...</div>;
  }

  const items = [
    { label: "Anti Raid", value: `${security.antiRaidThreshold} انضمام/دقيقة` },
    { label: "Anti Spam", value: `${security.antiSpamThreshold} رسائل/10 ثوان` },
    { label: "Anti Link", value: security.antiLinkEnabled ? "مفعّل" : "معطّل" },
    { label: "Warn Limit", value: `${security.warnLimit}` },
    { label: "Auto Mute", value: `${security.autoMuteMinutes} دقيقة` },
    { label: "Lockdown", value: security.lockdownMode ? "مفعّل" : "متوقف" }
  ];

  return (
    <SectionCard title="Security System" eyebrow="Anti Raid • Anti Spam • Auto Mute">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-3xl border border-white/5 bg-white/5 p-5">
            <div className="mb-2 text-sm text-slate-400">{item.label}</div>
            <div className="font-[var(--font-changa)] text-2xl text-white">{item.value}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

