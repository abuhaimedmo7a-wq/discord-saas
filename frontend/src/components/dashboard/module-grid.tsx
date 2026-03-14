"use client";

import { motion } from "framer-motion";
import { moduleCatalog, type ModuleState } from "@/lib/module-catalog";

export function ModuleGrid({
  modules,
  onToggle
}: {
  modules: ModuleState;
  onToggle?: (key: keyof ModuleState, nextValue: boolean) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {moduleCatalog.map((moduleItem, index) => (
        <motion.div
          key={moduleItem.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04 }}
          className="glass-panel rounded-3xl p-5 shadow-glow"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="mb-1 font-[var(--font-changa)] text-lg text-white">{moduleItem.label}</h3>
              <p className="text-sm leading-6 text-slate-400">{moduleItem.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggle?.(moduleItem.key, !modules[moduleItem.key])}
              className={`relative h-8 w-16 rounded-full transition ${
                modules[moduleItem.key] ? "bg-emerald-400/80" : "bg-slate-700"
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${
                  modules[moduleItem.key] ? "right-1" : "right-9"
                }`}
              />
            </button>
          </div>

          <div className="rounded-2xl border border-white/5 bg-white/5 px-3 py-2 text-sm text-slate-300">
            الحالة الحالية: {modules[moduleItem.key] ? "مفعّل" : "معطّل"}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

