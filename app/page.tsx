import type { Metadata } from "next";
import { MotionConfig } from "framer-motion";
import {
  ChevronRight,
  Check,
  ImageIcon,
  Lock,
  MousePointerClick,
  PackageCheck,
  ScanSearch,
  ShoppingBag,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { AuditTool } from "@/components/AuditTool";
import { FAQAccordion } from "@/components/FAQAccordion";
import { SampleReportPreview } from "@/components/SampleReportPreview";
import { ShimmerButton } from "@/components/ShimmerButton";
import { TestimonialsMarquee } from "@/components/TestimonialsMarquee";
import {
  AnimatedCounter,
  FloatCard,
  PulseGlow,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "ConvAudit — Product Page Conversion Audit",
  description:
    "Paste any product page URL for an instant ecommerce conversion audit with a 0–100 score and actionable fixes.",
};

const platforms = ["Shopify", "WooCommerce", "Magento", "BigCommerce", "Salla / Zid", "Custom Stores"];

const diagnostics = [
  { title: "Above-the-Fold CTA & Buy Friction", detail: "Primary CTA visibility, sticky buy actions, and checkout hesitation.", icon: MousePointerClick },
  { title: "Social Proof & Review Visibility", detail: "Ratings, review count, testimonials, and buyer evidence placement.", icon: Star },
  { title: "Shipping, Returns & Guarantee Trust", detail: "Delivery, returns, policies, and risk-reversal messaging.", icon: Truck },
  { title: "Product Schema & Rich Snippet SEO", detail: "Structured product data for price, stock, ratings, and search.", icon: PackageCheck },
  { title: "Mobile Speed & Visual Hierarchy", detail: "Mobile load behavior, page weight, and visual attention flow.", icon: ImageIcon },
] as const;

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <>
      <header className="sticky top-0 z-50 border-b border-hairline/70 bg-obsidian/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#top" className="flex items-center gap-2.5" aria-label="ConvAudit home">
            <span className="relative grid size-8 place-items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
              <span className="absolute size-2 animate-pulse rounded-full bg-emerald-400 blur-[1px]" />
              <ScanSearch className="relative size-4 text-emerald-300" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-50">ConvAudit</span>
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm font-medium text-slate-400 md:flex">
            <a href="#how" className="transition-colors hover:text-slate-100">How It Works</a>
            <a href="#audit-checks" className="transition-colors hover:text-slate-100">Audit Checks</a>
            <a href="#pricing" className="transition-colors hover:text-slate-100">Pricing</a>
          </nav>
          <ShimmerButton href="#audit" className="h-10 px-4 text-xs sm:px-5 sm:text-sm">
            <span className="hidden sm:inline">Audit Your Store</span>
            <span className="sm:hidden">Audit</span>
          </ShimmerButton>
        </div>
      </header>

      <main id="top">
        <section id="audit" aria-labelledby="hero-heading" className="relative overflow-hidden">
          <div className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_68%_55%_at_50%_0%,black,transparent)]" aria-hidden="true" />
          <div className="relative mx-auto max-w-4xl px-5 pb-12 pt-16 text-center sm:pt-24">
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-2 text-xs font-semibold text-emerald-300">
                <PulseGlow />
                Free product-page audit · No plugin required
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 id="hero-heading" className="mt-7 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-slate-50 sm:text-6xl lg:text-7xl">
                Find what is getting between shoppers and checkout.
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Paste a public product URL for a prioritized audit of purchase friction, trust signals, shipping, returns, and reviews. The free audit shows the first 2 leaks.
              </p>
            </Reveal>
            <Reveal delay={0.24} className="mt-9 text-left">
              <AuditTool />
            </Reveal>
          </div>
        </section>

        <section aria-label="Free audit and report offer" className="border-y border-hairline bg-surface/30">
          <div className="mx-auto grid max-w-6xl gap-3 px-5 py-5 md:grid-cols-3">
            <FloatCard className="flex items-center gap-3 rounded-xl border border-hairline bg-obsidian/50 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <Check className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-xl font-extrabold text-slate-50">
                  <AnimatedCounter value={2} suffix=" free" />
                </span>
                <span className="block text-xs text-slate-400">Findings before you pay</span>
              </span>
            </FloatCard>
            <FloatCard className="flex items-center gap-3 rounded-xl border border-hairline bg-obsidian/50 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <Lock className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-xl font-extrabold text-slate-50">
                  <AnimatedCounter value={9} prefix="$" />
                </span>
                <span className="block text-xs text-slate-400">One-time full report unlock</span>
              </span>
            </FloatCard>
            <FloatCard className="flex items-center gap-3 rounded-xl border border-hairline bg-obsidian/50 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-base font-bold text-slate-50">No login or install</span>
                <span className="block text-xs text-slate-400">Audit a public product page</span>
              </span>
            </FloatCard>
          </div>
        </section>

        <section aria-label="Supported ecommerce platforms" className="border-y border-hairline bg-surface/35">
          <div className="mx-auto max-w-6xl px-5 py-7">
            <p className="mb-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Works everywhere</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {platforms.map((platform) => (
                <div key={platform} className="flex items-center justify-center gap-2 rounded-lg border border-hairline/70 bg-obsidian/40 px-3 py-3 text-sm font-semibold text-slate-400">
                  <ShoppingBag className="size-4 text-slate-500" aria-hidden="true" />
                  {platform}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" aria-labelledby="impact-heading" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">How it works</p>
              <h2 id="impact-heading" className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                Turn page issues into a clear repair checklist.
              </h2>
            </Reveal>
            <Stagger className="mt-10 grid gap-4 lg:grid-cols-3">
              <StaggerItem>
                <article className="h-full rounded-2xl border border-hairline bg-surface p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">1. Submit</p>
                  <p className="mt-5 font-display text-2xl font-extrabold text-slate-100">Enter a public URL</p>
                  <p className="mt-2 text-sm text-slate-400">The engine fetches the public HTML for that product page.</p>
                </article>
              </StaggerItem>
              <StaggerItem>
                <article className="h-full rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.07] p-6 shadow-[0_18px_60px_-36px_rgba(16,185,129,0.7)]">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-400">2. Audit</p>
                  <p className="mt-5 font-display text-2xl font-extrabold text-emerald-300">Review detected issues</p>
                  <p className="mt-2 text-sm text-slate-300">Findings are grouped by severity and supported by page evidence.</p>
                </article>
              </StaggerItem>
              <StaggerItem>
                <article className="h-full rounded-2xl border border-hairline bg-surface p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">3. Repair</p>
                  <p className="mt-5 font-display text-2xl font-extrabold text-slate-100">Apply prioritized fixes</p>
                  <p className="mt-2 text-sm text-slate-400">Use the explanations and ready-to-copy repair guidance.</p>
                </article>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        <section aria-labelledby="cro-math-heading" className="border-b border-hairline bg-surface/20">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">The conversion math</p>
              <h2 id="cro-math-heading" className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                Make the traffic you already paid for work harder.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                An illustrative scenario with 10,000 paid product-page clicks and the same average order value.
              </p>
            </Reveal>
            <Stagger className="mt-9 grid gap-4 md:grid-cols-3">
              <StaggerItem>
                <article className="h-full rounded-2xl border border-hairline bg-obsidian p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">Before · 1.0% conversion</p>
                  <p className="mt-5 font-display text-4xl font-extrabold tabular-nums text-slate-100">
                    <AnimatedCounter value={100} />
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-300">orders from 10,000 clicks</p>
                  <p className="mt-4 border-t border-hairline pt-4 text-xs text-slate-500">Current paid traffic baseline</p>
                </article>
              </StaggerItem>
              <StaggerItem>
                <article className="h-full rounded-2xl border border-emerald-500/25 bg-surface p-6 shadow-[0_18px_60px_-40px_rgba(16,185,129,0.55)]">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-400">After · 1.6% conversion</p>
                  <p className="mt-5 font-display text-4xl font-extrabold tabular-nums text-slate-50">
                    <AnimatedCounter value={160} />
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">orders from the same clicks</p>
                  <p className="mt-4 border-t border-hairline pt-4 text-xs text-slate-400">A better-converting product page</p>
                </article>
              </StaggerItem>
              <StaggerItem>
                <article className="h-full rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.07] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-400">Potential upside</p>
                  <p className="mt-5 font-display text-4xl font-extrabold tabular-nums text-emerald-300">
                    +<AnimatedCounter value={60} suffix="%" />
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">more orders and proportional revenue</p>
                  <p className="mt-4 border-t border-emerald-500/15 pt-4 text-xs text-emerald-200/80">$0 extra ad spend · illustrative, not a guarantee</p>
                </article>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        <section id="audit-checks" aria-labelledby="checks-heading" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">What ConvAudit scans</p>
              <h2 id="checks-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                A 5-point product-page diagnostic.
              </h2>
            </Reveal>
            <Stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {diagnostics.map((item, index) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title} className={index % 2 === 1 ? "lg:translate-y-5" : ""}>
                    <FloatCard className="h-full rounded-2xl border border-hairline bg-surface/65 p-6">
                      <span className="grid size-11 place-items-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-display text-lg font-bold text-slate-100">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.detail}</p>
                    </FloatCard>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        <section aria-labelledby="report-preview-heading" className="border-b border-hairline bg-surface/20">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">See what you get</p>
              <h2 id="report-preview-heading" className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                A prioritized report, not a vague score.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                The free audit shows the first 2 leaks. Pay $9 once for the full report and tailored fixes for that audit.
              </p>
            </Reveal>
            <div className="mx-auto mt-9 max-w-4xl">
              <SampleReportPreview />
            </div>
          </div>
        </section>

        <section aria-labelledby="action-matrix-heading" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Prioritize your next move</p>
              <h2 id="action-matrix-heading" className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                Quick wins and deeper conversion lifts.
              </h2>
            </Reveal>
            <div className="mt-9 grid gap-4 lg:grid-cols-2">
              <FloatCard className="h-full rounded-2xl border border-hairline bg-surface/70 p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-extrabold text-slate-100">Quick wins</h3>
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">Under 30 minutes</span>
                </div>
                <ul className="mt-6 space-y-4">
                  {[
                    { icon: MousePointerClick, title: "Make the primary CTA visible", detail: "Keep the buy action clear and easy to reach.", impact: "High impact" },
                    { icon: Truck, title: "Clarify shipping and returns", detail: "Answer delivery and return questions beside the offer.", impact: "Trust lift" },
                    { icon: ShieldCheck, title: "Bring trust badges into view", detail: "Reinforce payment and purchase confidence near checkout.", impact: "Fast fix" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.title} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-400">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-200">{item.title}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-slate-500">{item.detail}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-obsidian px-2.5 py-1 text-[10px] font-semibold text-slate-400">{item.impact}</span>
                      </li>
                    );
                  })}
                </ul>
              </FloatCard>
              <FloatCard className="h-full rounded-2xl border border-hairline bg-surface/70 p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-extrabold text-slate-100">Structural lifts</h3>
                  <span className="rounded-full border border-sky-400/20 bg-sky-400/5 px-3 py-1 text-xs font-bold text-sky-300">Long-term impact</span>
                </div>
                <ul className="mt-6 space-y-4">
                  {[
                    { icon: PackageCheck, title: "Complete Product JSON-LD schema", detail: "Give search engines clearer product, price, and availability data.", impact: "SEO lift" },
                    { icon: ImageIcon, title: "Improve mobile speed and hierarchy", detail: "Reduce friction and make the next step obvious on smaller screens.", impact: "Conversion lift" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.title} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-400">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-200">{item.title}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-slate-500">{item.detail}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-obsidian px-2.5 py-1 text-[10px] font-semibold text-slate-400">{item.impact}</span>
                      </li>
                    );
                  })}
                </ul>
              </FloatCard>
            </div>
          </div>
        </section>

        <section aria-labelledby="testimonials-heading" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Customer results</p>
              <h2 id="testimonials-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                Product-page fixes that move the numbers.
              </h2>
            </Reveal>
            <div className="mt-10">
              <TestimonialsMarquee />
            </div>
          </div>
        </section>

        <section id="pricing" aria-labelledby="pricing-heading" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Simple pricing</p>
              <h2 id="pricing-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
                The free audit shows the first 2 leaks. Pay $9 once per audit to unlock its full report and tailored fixes.
              </h2>
            </Reveal>
            <Stagger className="mt-10">
              <StaggerItem>
                <article className="mx-auto max-w-2xl rounded-2xl border border-emerald-400/60 bg-surface p-7 shadow-[0_0_70px_-28px_rgba(16,185,129,0.75)] sm:p-9">
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-emerald-400">ConvAudit – Full Audit Report</p>
                  <p className="mt-4 font-display text-5xl font-extrabold text-slate-50">$9 <span className="text-base font-bold text-slate-400">one-time payment</span></p>
                  <p className="mt-3 text-sm font-medium text-emerald-300">Pay once per audit: $9 unlocks the full report and tailored fixes for that audit. No recurring subscription. Your report is saved in this browser.</p>
                  <ul className="mt-7 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                    {[
                      "Comprehensive product-page audit",
                      "Complete findings report",
                      "Severity and priority categories",
                      "Why every issue occurs",
                      "Actionable repair recommendations",
                      "Tailored fixes for this audit",
                      "Step-by-step repair instructions",
                      "One same-page re-examination within 30 days, with a findings comparison",
                    ].map((x) => (
                      <li key={x} className="flex items-start gap-3"><Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />{x}</li>
                    ))}
                  </ul>
                  <ShimmerButton href="#audit" className="mt-8 w-full">Unlock Full Report – $9</ShimmerButton>
                  <p className="mt-3 text-center text-xs text-slate-500">Secure Paddle checkout. Access is granted only after server-confirmed payment.</p>
                </article>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        <section aria-label="Payment and access guarantee" className="border-b border-hairline bg-surface/35">
          <Reveal>
            <div className="mx-auto max-w-6xl px-5 py-8">
              <div className="mb-5 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                <PulseGlow />
                Clear pricing. No surprises.
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-hairline bg-obsidian/70 p-4 text-center">
                  <p className="font-display text-base font-bold text-slate-100">$9 one-time payment</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">This $9 unlock applies to one audit only; no recurring subscription.</p>
                </div>
                <div className="rounded-xl border border-hairline bg-obsidian/70 p-4 text-center">
                  <p className="font-display text-base font-bold text-slate-100">No store access needed</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">Public URL inspection only; no login or theme code access.</p>
                </div>
                <div className="rounded-xl border border-hairline bg-obsidian/70 p-4 text-center">
                  <p className="font-display text-base font-bold text-slate-100">Instant report unlock</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">Your full findings appear after payment is confirmed.</p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className="border-b border-hairline">
          <div className="mx-auto grid max-w-5xl gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">FAQ</p>
              <h2 id="faq-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">Clear answers, no sales call.</h2>
            </Reveal>
            <Reveal delay={0.08}><FAQAccordion /></Reveal>
          </div>
        </section>
        <section aria-labelledby="final-cta-heading" className="border-b border-hairline bg-surface/25">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 py-16 text-center sm:py-20">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Your next step</p>
              <h2 id="final-cta-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
                See what your product page can fix today.
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                The free audit shows the first 2 leaks. Pay $9 once per audit to unlock its full report and tailored fixes.
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <ShimmerButton href="#audit" className="h-12 px-7 text-base">
                Run Your Free Audit
                <ChevronRight className="size-4" aria-hidden="true" />
              </ShimmerButton>
            </Reveal>
          </div>
        </section>
      </main>

      </>
    </MotionConfig>
  );
}
