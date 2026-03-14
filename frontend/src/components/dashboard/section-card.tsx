import { cn } from "@/lib/utils";

export function SectionCard({
  title,
  eyebrow,
  children,
  className
}: {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("glass-panel rounded-3xl p-6 shadow-glow", className)}>
      <div className="mb-5">
        {eyebrow ? <div className="mb-2 text-xs text-slate-400">{eyebrow}</div> : null}
        <h2 className="font-[var(--font-changa)] text-xl text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}

