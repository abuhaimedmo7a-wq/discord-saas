"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, LogOut } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

export function Header({ title, subtitle }: { title: string; subtitle: string }) {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <div className="glass-panel mb-6 flex flex-col gap-4 rounded-[28px] p-5 shadow-glow md:flex-row md:items-center md:justify-between">
      <div>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="mb-3 inline-flex items-center gap-2 text-sm text-slate-400"
        >
          <ChevronLeft size={16} />
          العودة إلى قائمة السيرفرات
        </button>
        <h1 className="font-[var(--font-changa)] text-3xl text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
          <div className="text-sm text-white">{user?.globalName || user?.username || "مشرف"}</div>
          <div className="text-xs text-slate-400">Discord OAuth Session</div>
        </div>
        <Link href="/" className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300">
          الرئيسية
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="rounded-2xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
        >
          <span className="inline-flex items-center gap-2">
            <LogOut size={16} />
            خروج
          </span>
        </button>
      </div>
    </div>
  );
}

