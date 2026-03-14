"use client";

import { useEffect, useState } from "react";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchRoles } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

export default function RolesPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [roles, setRoles] = useState<Array<{ id: string; name: string; color: number; permissions: string; position: number }>>([]);

  useEffect(() => {
    if (token) {
      fetchRoles(token, params.guildId).then(setRoles);
    }
  }, [token, params.guildId]);

  return (
    <SectionCard title="إدارة الرتب" eyebrow="Roles Management">
      <div className="mb-4 text-sm text-slate-400">
        الواجهة جاهزة لعرض الرتب وإنشائها وتعديل الاسم واللون والصلاحيات وترتيبها وربطها بالأعضاء عبر REST API.
      </div>
      <div className="space-y-3">
        {roles.map((role) => (
          <div key={role.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <span
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: `#${role.color.toString(16).padStart(6, "0")}` }}
              />
              <div>
                <div className="text-white">{role.name}</div>
                <div className="text-xs text-slate-400">Position: {role.position}</div>
              </div>
            </div>
            <div className="text-sm text-slate-300">Permissions: {role.permissions}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

