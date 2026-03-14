"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GuildCard } from "@/components/dashboard/guild-card";
import { useAuth } from "@/components/providers/auth-provider";
import { fetchGuilds } from "@/lib/api";
import type { GuildCard as GuildCardType } from "@/lib/types";

export default function DashboardListPage() {
  const router = useRouter();
  const { ready, token } = useAuth();
  const [guilds, setGuilds] = useState<GuildCardType[]>([]);

  useEffect(() => {
    if (ready && !token) {
      router.replace("/");
      return;
    }

    if (!token) {
      return;
    }

    fetchGuilds(token).then(setGuilds);
  }, [ready, token, router]);

  return (
    <main className="mx-auto max-w-[1680px] px-4 py-6 xl:px-8">
      <div className="glass-panel mb-6 rounded-[34px] p-7 shadow-glow">
        <h1 className="font-[var(--font-changa)] text-4xl text-white">اختر السيرفر</h1>
        <p className="mt-3 text-slate-400">
          يتم عرض السيرفرات التي تملكها أو لديك فيها صلاحيات إدارة عبر Discord OAuth2.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {guilds.map((guild) => (
          <GuildCard key={guild.id} guild={guild} />
        ))}
      </div>
    </main>
  );
}

