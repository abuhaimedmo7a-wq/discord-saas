import type { DashboardResponse } from "@/lib/types";

export function ActivityFeed({ logs }: { logs: DashboardResponse["recentLogs"] }) {
  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <div key={log.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
          <div className="mb-1 text-sm text-white">
            {log.actorName} • {log.type}
          </div>
          <div className="text-xs text-slate-400">
            {log.targetName || "بدون هدف محدد"} • {new Date(log.createdAt).toLocaleString("ar-SA")}
          </div>
        </div>
      ))}
    </div>
  );
}

