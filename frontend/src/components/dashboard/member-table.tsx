import type { MemberRow } from "@/lib/types";

export function MemberTable({ members }: { members: MemberRow[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/5">
      <div className="grid grid-cols-[1.4fr,0.7fr,0.7fr,0.6fr] gap-4 bg-white/5 px-5 py-4 text-sm text-slate-400">
        <span>العضو</span>
        <span>الرسائل</span>
        <span>المستوى</span>
        <span>التحذيرات</span>
      </div>
      <div className="divide-y divide-white/5">
        {members.map((member) => (
          <div key={member.id} className="grid grid-cols-[1.4fr,0.7fr,0.7fr,0.6fr] gap-4 px-5 py-4 text-sm">
            <span className="font-medium text-white">{member.username}</span>
            <span className="text-slate-300">{member.stats?.messageCount ?? 0}</span>
            <span className="text-slate-300">{member.stats?.level ?? 1}</span>
            <span className="text-slate-300">{member.stats?.warns ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

