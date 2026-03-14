"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bot, Coins, FolderCog, Home, Shield, Ticket, Users, UsersRound, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { key: "overview", label: "الرئيسية", href: "", icon: Home },
  { key: "modules", label: "الوحدات", href: "/modules", icon: Wrench },
  { key: "analytics", label: "التحليلات", href: "/analytics", icon: BarChart3 },
  { key: "members", label: "الأعضاء", href: "/members", icon: Users },
  { key: "roles", label: "الرتب", href: "/roles", icon: UsersRound },
  { key: "channels", label: "الرومات", href: "/channels", icon: FolderCog },
  { key: "tickets", label: "التذاكر", href: "/tickets", icon: Ticket },
  { key: "economy", label: "الاقتصاد", href: "/economy", icon: Coins },
  { key: "security", label: "الحماية", href: "/security", icon: Shield },
  { key: "team", label: "الفريق", href: "/team", icon: UsersRound },
  { key: "ai", label: "الذكاء الاصطناعي", href: "/ai", icon: Bot }
];

export function Sidebar({ guildId }: { guildId: string }) {
  const pathname = usePathname();

  return (
    <aside className="glass-panel hidden min-h-[calc(100vh-48px)] w-72 rounded-[32px] p-6 shadow-glow xl:block">
      <div className="mb-8">
        <div className="mb-2 font-[var(--font-changa)] text-2xl text-white">Control Center</div>
        <div className="text-sm text-slate-400">لوحة تحكم عربية لإدارة Discord</div>
      </div>

      <nav className="space-y-2">
        {items.map((item) => {
          const href = `/dashboard/${guildId}${item.href}`;
          const Icon = item.icon;
          const active = pathname === href;

          return (
            <Link
              key={item.key}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

