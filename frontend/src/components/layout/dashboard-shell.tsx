"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function DashboardShell({
  guildId,
  title,
  subtitle,
  children
}: {
  guildId: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { ready, token } = useAuth();

  useEffect(() => {
    if (ready && !token) {
      router.replace("/");
    }
  }, [ready, token, router]);

  return (
    <div className="mx-auto flex max-w-[1720px] gap-6 px-4 py-6 xl:px-6">
      <Sidebar guildId={guildId} />
      <main className="min-w-0 flex-1">
        <Header title={title} subtitle={subtitle} />
        {children}
      </main>
    </div>
  );
}
