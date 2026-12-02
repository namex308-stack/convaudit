import type { ReactNode } from "react";
import Link from "next/link";

export function InfoPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-[65vh]">
      <div className="mx-auto max-w-4xl px-5 pb-16 pt-8 sm:pb-24 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link href="/" className="transition-colors hover:text-emerald-300">Home</Link>
          <span aria-hidden="true" className="px-2 text-slate-700">/</span>
          <span className="text-slate-400">{title}</span>
        </nav>
        <header className="mt-10 border-b border-hairline pb-8 sm:mt-14 sm:pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">ConvAudit · Information</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {description}
          </p>
          <p className="mt-5 text-xs text-slate-500">Last updated: December 2, 2026</p>
        </header>
        <div className="mt-8 space-y-5 sm:mt-10">{children}</div>
      </div>
    </main>
  );
}

export function InfoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-hairline bg-surface/45 p-5 sm:p-7">
      <h2 className="font-display text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-slate-400 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function InfoList({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-emerald-400">
      {children}
    </ul>
  );
}
