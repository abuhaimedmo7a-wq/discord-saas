import { ArrowUpRight } from "lucide-react";

export function StatCard({
  title,
  value,
  hint
}: {
  title: string;
  value: string | number;
  hint: string;
}) {
  return (
    <div className="glass-panel rounded-3xl p-5 shadow-glow">
      <div className="mb-3 flex items-center justify-between text-slate-400">
        <span className="text-sm">{title}</span>
        <ArrowUpRight size={16} />
      </div>
      <div className="mb-2 font-[var(--font-changa)] text-3xl text-white">{value}</div>
      <div className="text-sm text-slate-400">{hint}</div>
    </div>
  );
}

