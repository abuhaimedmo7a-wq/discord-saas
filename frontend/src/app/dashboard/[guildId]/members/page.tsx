"use client";

import { useEffect, useMemo, useState } from "react";
import { MemberTable } from "@/components/dashboard/member-table";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchMembers } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { MemberRow } from "@/lib/types";

export default function MembersPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (token) {
      fetchMembers(token, params.guildId).then(setMembers);
    }
  }, [token, params.guildId]);

  const filtered = useMemo(
    () => members.filter((member) => member.username.toLowerCase().includes(query.toLowerCase())),
    [members, query]
  );

  return (
    <SectionCard title="إدارة الأعضاء" eyebrow="Members Management">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث عن عضو..."
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none md:max-w-sm"
        />
        <div className="text-sm text-slate-400">
          متاح عبر الـ API: عرض، بحث، Kick، Ban، Mute، إعطاء وإزالة الرتب.
        </div>
      </div>
      <MemberTable members={filtered} />
    </SectionCard>
  );
}

