"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import { AnimatedCounter } from "@/components/MotionPrimitives";

const score = 58;
const circumference = 2 * Math.PI * 43;

const unlockedFindings = [
  {
    title: "Make the primary buy action easier to spot",
    detail: "The purchase action competes with secondary page elements.",
    priority: "High priority",
  },
  {
    title: "Show delivery and returns beside the price",
    detail: "Key purchase reassurance is missing near the decision point.",
    priority: "Quick win",
  },
];

export function SampleReportPreview() {
  const prefersReducedMotion = useReducedMotion() === true;
  const revealTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98] as const };

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={revealTransition}
      className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-surface/80 shadow-[0_24px_80px_-40px_rgba(16,185,129,0.35)]"
      aria-label="Illustrative sample product page audit report"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-7">
        <div>
          <p className="font-display text-sm font-bold text-slate-100">Sample audit report</p>
          <p className="mt-1 font-mono text-xs text-slate-500">shop.example/products/everyday-tote</p>
        </div>
        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300">
          Illustrative data
        </span>
      </div>

      <div className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-7">
        <div className="flex items-center gap-5 sm:flex-col sm:items-center sm:gap-2">
          <div className="relative size-28 shrink-0">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="43" fill="none" stroke="#1E293B" strokeWidth="8" />
              <motion.circle
                cx="50"
                cy="50"
                r="43"
                fill="none"
                stroke="#34D399"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={
                  prefersReducedMotion
                    ? { strokeDashoffset: circumference * (1 - score / 100) }
                    : { strokeDashoffset: circumference }
                }
                whileInView={{ strokeDashoffset: circumference * (1 - score / 100) }}
                viewport={{ once: true }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 1.25, delay: 0.15, ease: [0.22, 1, 0.36, 1] }
                }
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-extrabold tabular-nums text-slate-50">{score}</span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">Score / 100</span>
            </div>
          </div>
          <div className="sm:text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Projected monthly lift</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-300">
              <AnimatedCounter value={4800} prefix="$" />
            </p>
            <p className="text-[11px] text-slate-500">Sample estimate; results vary</p>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-sm font-bold text-slate-100">Priority findings</h3>
            <span className="text-xs text-slate-500">2 unlocked</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {unlockedFindings.map((finding, index) => (
              <motion.div
                key={finding.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: prefersReducedMotion ? 0 : 0.2 + index * 0.12 }}
                className="rounded-xl border border-hairline bg-obsidian/55 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-200">{finding.title}</p>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    {finding.priority}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{finding.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mx-5 mb-5 overflow-hidden rounded-xl border border-hairline sm:mx-7 sm:mb-7">
        <div aria-hidden="true" className="space-y-2.5 p-4 blur-[3px]">
          <div className="h-3 w-2/3 rounded bg-slate-600/70" />
          <div className="h-2.5 w-full rounded bg-slate-700/70" />
          <div className="h-2.5 w-4/5 rounded bg-slate-700/70" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-obsidian/55 px-3 text-center backdrop-blur-[2px]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Lock className="size-3.5 text-emerald-400" aria-hidden="true" />
            High-impact findings are locked
          </div>
          <a
            href="#audit"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-obsidian px-4 py-2 text-xs font-bold text-emerald-300 shadow-lg shadow-black/30 transition-colors hover:border-emerald-300 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Unlock Full Report — $9
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="flex items-center justify-center gap-1.5 border-t border-hairline px-4 py-3 text-[11px] text-slate-500">
        <ShieldCheck className="size-3.5 text-emerald-500" aria-hidden="true" />
        The free audit shows the first 2 leaks. Pay $9 once per audit for its full report and tailored fixes.
      </p>
    </motion.article>
  );
}
