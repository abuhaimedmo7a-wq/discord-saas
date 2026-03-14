import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function GuildLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { guildId: string };
}) {
  return (
    <DashboardShell
      guildId={params.guildId}
      title="لوحة إدارة السيرفر"
      subtitle="إدارة شاملة للوحدات والأعضاء والأمن والتحليلات من واجهة عربية واحدة."
    >
      {children}
    </DashboardShell>
  );
}

