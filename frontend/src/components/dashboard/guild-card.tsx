"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { GuildCard as GuildCardType } from "@/lib/types";

export function GuildCard({ guild }: { guild: GuildCardType }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel rounded-[28px] p-5 shadow-glow"
    >
      <div className="mb-5 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/25 to-emerald-400/25 text-xl font-bold">
          {guild.name.slice(0, 1)}
        </div>
        <div>
          <h3 className="font-[var(--font-changa)] text-xl">{guild.name}</h3>
          <p className="text-sm text-slate-400">
            {guild.owner ? "Owner" : "Admin"} • {guild.stats.memberCount} عضو
          </p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 text-sm text-slate-300">
        <div className="rounded-2xl border border-white/5 bg-white/5 p-3">القنوات: {guild.stats.channelCount}</div>
        <div className="rounded-2xl border border-white/5 bg-white/5 p-3">الأدوار: {guild.stats.roleCount}</div>
      </div>

      <Link
        href={`/dashboard/${guild.id}`}
        className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-3 font-semibold text-slate-950"
      >
        فتح لوحة التحكم
      </Link>
    </motion.div>
  );
}

