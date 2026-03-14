"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchTeam } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { TeamMemberRow } from "@/lib/types";

export default function TeamPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [team, setTeam] = useState<TeamMemberRow[]>([]);

  useEffect(() => {
    if (token) {
      fetchTeam(token, params.guildId).then(setTeam);
    }
  }, [token, params.guildId]);

  return (
    <SectionCard title="Team Management" eyebrow="Owner • Admin • Moderator • Developer">
      <div className="space-y-3">
        {team.map((member) => (
          <div key={member._id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
            <div>
              <div className="text-white">{member.username}</div>
              <div className="text-xs text-slate-400">User ID: {member.userId}</div>
            </div>
            <div className="rounded-full bg-cyan-400/15 px-3 py-1 text-sm text-cyan-200">{member.role}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

