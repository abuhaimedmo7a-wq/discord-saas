"use client";

import { useEffect, useState } from "react";
import { ModuleGrid } from "@/components/dashboard/module-grid";
import { SectionCard } from "@/components/dashboard/section-card";
import { fetchModules, updateModules } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import type { ModuleState } from "@/lib/module-catalog";

export default function ModulesPage({ params }: { params: { guildId: string } }) {
  const { token } = useAuth();
  const [modules, setModules] = useState<ModuleState | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (token) {
      fetchModules(token, params.guildId).then(setModules);
    }
  }, [token, params.guildId]);

  if (!modules) {
    return <div className="glass-panel rounded-3xl p-6">جاري تحميل الـ Modules...</div>;
  }

  return (
    <SectionCard title="Feature Toggles" eyebrow="Modules Dashboard">
      <div className="mb-5 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
        جميع الأنظمة تكون معطلة افتراضياً عند إضافة البوت، ويمكن تفعيل كل وحدة أو تعطيلها من هنا.
      </div>
      {status ? <div className="mb-4 text-sm text-emerald-300">{status}</div> : null}
      <ModuleGrid
        modules={modules}
        onToggle={async (key, nextValue) => {
          if (!token) {
            return;
          }

          const optimistic = { ...modules, [key]: nextValue };
          setModules(optimistic);

          try {
            const nextModules = await updateModules(token, params.guildId, { [key]: nextValue });
            setModules(nextModules);
            setStatus(`تم تحديث حالة ${key} بنجاح.`);
          } catch (error) {
            setModules(modules);
            setStatus(error instanceof Error ? error.message : "تعذر تحديث الوحدة.");
          }
        }}
      />
    </SectionCard>
  );
}

