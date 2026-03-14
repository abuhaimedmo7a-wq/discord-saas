"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Bot, ChartColumn, Coins, Shield, Sparkles, Ticket, Wrench } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const features = [
  { title: "Modules مستقلة", description: "كل نظام يبدأ معطلاً افتراضياً ويعمل فقط بعد التفعيل.", icon: Wrench },
  { title: "AI Assistant", description: "مساعد ذكي للأعضاء والمشرفين وإنشاء فعاليات تلقائية.", icon: Bot },
  { title: "Economy + Store", description: "عملة، مكافآت يومية، أسبوعية ومتجر داخلي متكامل.", icon: Coins },
  { title: "Security Stack", description: "Anti Raid وAnti Spam وAnti Link وLockdown.", icon: Shield },
  { title: "Tickets + Support", description: "لوحة تذاكر وزر فتح وغلق وحفظ سجل.", icon: Ticket },
  { title: "Advanced Analytics", description: "Heatmap ورسوم يومية وأكثر روم وعضو نشاطاً.", icon: ChartColumn }
];

export default function HomePage() {
  const { token } = useAuth();

  return (
    <main className="mx-auto max-w-[1680px] px-4 py-6 xl:px-8">
      <div className="glass-panel relative overflow-hidden rounded-[40px] p-8 shadow-glow lg:p-10">
        <div className="absolute inset-0 bg-mesh-radial opacity-80" />
        <div className="relative grid gap-10 lg:grid-cols-[1.3fr,0.9fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              <Sparkles size={16} />
              منصة SaaS عربية لإدارة Discord
            </div>
            <h1 className="max-w-4xl font-[var(--font-changa)] text-4xl leading-[1.2] text-white md:text-6xl">
              لوحة تحكم احترافية
              <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent"> لإدارة سيرفرات Discord </span>
              مع بوت وذكاء اصطناعي وتحليلات واقتصاد.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
              المشروع مبني كـ Monorepo ويضم Frontend وBackend وBot وMongoDB وAI Systems ضمن منصة واحدة عربية بالكامل مع دعم RTL وDark Mode.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`${apiUrl}/api/auth/discord/login`}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-4 font-semibold text-slate-950"
              >
                تسجيل الدخول عبر Discord
                <ArrowLeft size={18} />
              </a>
              {token ? (
                <Link href="/dashboard" className="rounded-2xl border border-white/10 px-6 py-4 text-slate-200">
                  فتح لوحة السيرفرات
                </Link>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-5"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                    <Icon size={20} />
                  </div>
                  <h3 className="mb-2 font-[var(--font-changa)] text-lg text-white">{feature.title}</h3>
                  <p className="text-sm leading-7 text-slate-300">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

