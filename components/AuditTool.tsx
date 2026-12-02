"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Copy,
  Gauge,
  Lock,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Store,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BorderBeam } from "@/components/BorderBeam";
import { ShimmerButton } from "@/components/ShimmerButton";
import { AnimatedCounter, FloatCard, PulseGlow } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";
export type LeakSeverity = "critical" | "warning" | "opportunity";

interface Leak {
  id: string;
  title: string;
  severity: LeakSeverity;
  finding: string;
  evidence?: string;
  fix: string;
}

interface AuditReport {
  url: string;
  score: number;
  grade: string;
  leaks: Leak[];
  checksRun: number;
  passedChecks?: number;
  failedChecks?: number;
  engine: string;
  scannedAt: string;
  reportUnlocked?: boolean;
}

interface PurchaseRecord {
  sessionId: string;
  reportUrl: string;
  purchasedAt: number;
  originalReport: AuditReport;
  reexaminationUsedAt: number | null;
  reexaminationReport?: AuditReport;
}

const REPORT_STORAGE_KEY = "convaudit_report";
const PURCHASE_STORAGE_KEY = "convaudit_purchases";
const REEXAMINATION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const SCAN_STEPS = [
  "Fetching product HTML...",
  "Checking CTA & trust signals...",
  "Calculating conversion score...",
];

const SEVERITY: Record<
  Leak["severity"],
  { label: string; badge: string; icon: typeof XCircle }
> = {
  critical: { label: "Critical", badge: "border-rose-500/30 bg-rose-500/10 text-rose-400", icon: XCircle },
  warning: { label: "Warning", badge: "border-amber-500/30 bg-amber-500/10 text-amber-400", icon: AlertTriangle },
  opportunity: { label: "Opportunity", badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400", icon: TrendingUp },
};

function hostOf(u: string) {
  try {
    return new URL(u).hostname;
  } catch {
    return u;
  }
}

function isAuditReport(value: unknown): value is AuditReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<AuditReport>;
  return (
    typeof report.url === "string" &&
    typeof report.score === "number" &&
    typeof report.grade === "string" &&
    typeof report.checksRun === "number" &&
    typeof report.engine === "string" &&
    typeof report.scannedAt === "string" &&
    Array.isArray(report.leaks) &&
    report.leaks.every(
      (leak) =>
        leak &&
        typeof leak.id === "string" &&
        typeof leak.title === "string" &&
        typeof leak.finding === "string" &&
        typeof leak.fix === "string",
    )
  );
}

function isPurchaseRecord(value: unknown): value is PurchaseRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<PurchaseRecord>;
  return (
    typeof record.sessionId === "string" &&
    typeof record.reportUrl === "string" &&
    typeof record.purchasedAt === "number" &&
    isAuditReport(record.originalReport) &&
    (record.reexaminationUsedAt === null ||
      typeof record.reexaminationUsedAt === "number") &&
    (record.reexaminationReport === undefined ||
      isAuditReport(record.reexaminationReport))
  );
}

function normalizePageUrl(value: string) {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.toString();
  } catch {
    return value.trim();
  }
}

function readPurchaseRecords(): PurchaseRecord[] {
  const saved = localStorage.getItem(PURCHASE_STORAGE_KEY);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every(isPurchaseRecord)) {
    throw new Error("Saved purchase data is invalid. Clear ConvAudit’s local site data and contact support.");
  }
  return parsed;
}

function savePurchaseRecord(
  existing: PurchaseRecord[],
  record: PurchaseRecord,
) {
  const updated = [
    ...existing.filter((item) => item.sessionId !== record.sessionId),
    record,
  ];
  localStorage.setItem(PURCHASE_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

/* ── animated 0–100 dial ────────────────────────────────────────────────── */

function ScoreDial({ score }: { score: number }) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const prefersReducedMotion = useReducedMotion() === true;
  const color = score >= 70 ? "#34D399" : score >= 50 ? "#F59E0B" : "#F43F5E";
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 148 148" className="size-full -rotate-90">
        <circle cx="74" cy="74" r={r} fill="none" stroke="#1E293B" strokeWidth="9" />
        <motion.circle
          cx="74"
          cy="74"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={
            prefersReducedMotion
              ? { strokeDashoffset: c - (c * score) / 100 }
              : { strokeDashoffset: c }
          }
          animate={{ strokeDashoffset: c - (c * score) / 100 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 1.4, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedCounter value={score} className="font-display text-4xl font-extrabold tabular-nums text-slate-50" />
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Score / 100
        </span>
      </div>
    </div>
  );
}

/* ── one finding ────────────────────────────────────────────────────────── */

function LeakCard({
  leak,
  onCopy,
  copiedId,
}: {
  leak: Leak;
  onCopy: (l: Leak) => void;
  copiedId: string | null;
}) {
  const sev = SEVERITY[leak.severity];
  const Icon = sev.icon;
  const copied = copiedId === leak.id;
  const prefersReducedMotion = useReducedMotion() === true;
  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }
      }
      className="rounded-xl border border-hairline bg-obsidian/60 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-hairline bg-surface">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <h4 className="font-display text-sm font-bold text-slate-100">{leak.title}</h4>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("border", sev.badge)}>
            {sev.label}
          </Badge>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{leak.finding}</p>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-dashed border-hairline bg-surface/70 px-3.5 py-2.5">
        <code className="truncate font-mono text-xs text-emerald-300/90">{leak.fix.slice(0, 64)}…</code>
        <button
          type="button"
          onClick={() => onCopy(leak)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-hairline bg-obsidian px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-emerald-500/40 hover:text-emerald-400 active:scale-[0.97]"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy fix"}
        </button>
      </div>
    </motion.article>
  );
}

/* ── the tool ───────────────────────────────────────────────────────────── */

type Phase = "idle" | "scanning" | "report";

export function AuditTool() {
  const prefersReducedMotion = useReducedMotion() === true;
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [stepIdx, setStepIdx] = useState(0);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [purchaseRecords, setPurchaseRecords] = useState<PurchaseRecord[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [reexaminationPending, setReexaminationPending] = useState(false);
  const restorationStarted = useRef(false);

  const freeLeaks = report?.leaks.slice(0, 2) ?? [];
  const lockedLeaks = report?.leaks.slice(2) ?? [];
  const purchasedReport = report
    ? purchaseRecords.find(
        (purchase) =>
          normalizePageUrl(purchase.reportUrl) === normalizePageUrl(report.url),
      )
    : undefined;
  const reexamination = purchasedReport?.reexaminationReport;
  const resolvedFindings =
    purchasedReport && reexamination
      ? purchasedReport.originalReport.leaks.filter(
          (original) =>
            !reexamination.leaks.some((current) => current.id === original.id),
        )
      : [];
  const remainingFindings =
    purchasedReport && reexamination
      ? purchasedReport.originalReport.leaks.filter((original) =>
          reexamination.leaks.some((current) => current.id === original.id),
        )
      : [];
  const newFindings =
    purchasedReport && reexamination
      ? reexamination.leaks.filter(
          (current) =>
            !purchasedReport.originalReport.leaks.some(
              (original) => original.id === current.id,
            ),
        )
      : [];

  useEffect(() => {
    if (restorationStarted.current) return;
    restorationStarted.current = true;

    async function restoreLocalReport() {
      try {
        let savedReport = localStorage.getItem(REPORT_STORAGE_KEY);
        if (!savedReport) {
          savedReport = sessionStorage.getItem(REPORT_STORAGE_KEY);
          if (savedReport) {
            localStorage.setItem(REPORT_STORAGE_KEY, savedReport);
            sessionStorage.removeItem(REPORT_STORAGE_KEY);
          }
        }

        const parsedReport: unknown = savedReport
          ? JSON.parse(savedReport)
          : null;
        if (savedReport && !isAuditReport(parsedReport)) {
          throw new Error("The saved audit report is invalid. Clear ConvAudit’s local site data and run the audit again.");
        }
        const storedReport = isAuditReport(parsedReport) ? parsedReport : null;

        const records = readPurchaseRecords();
        setCurrentTime(Date.now());
        setPurchaseRecords(records);

        const matchingPurchase = storedReport
          ? records.find(
              (purchase) =>
                normalizePageUrl(purchase.reportUrl) ===
                normalizePageUrl(storedReport.url),
            )
          : undefined;
        const restoredReport =
          matchingPurchase?.reexaminationReport ??
          matchingPurchase?.originalReport ??
          storedReport;
        if (restoredReport) {
          setReport(restoredReport);
          setUrl(restoredReport.url);
          setPhase("report");
          setUnlocked(Boolean(matchingPurchase || restoredReport.reportUnlocked));
        }

        const params = new URLSearchParams(window.location.search);
        const checkoutSessionId =
          params.get("unlock") ??
          sessionStorage.getItem("convaudit_paid_session");
        if (!checkoutSessionId) return;

        const existingPurchase = records.find(
          (purchase) => purchase.sessionId === checkoutSessionId,
        );
        if (!params.has("unlock") && existingPurchase) {
          sessionStorage.removeItem("convaudit_paid_session");
          return;
        }

        const verificationResponse = await fetch(
          `/api/verify-payment?session_id=${encodeURIComponent(checkoutSessionId)}`,
        );
        const verification: unknown = await verificationResponse.json();
        if (
          !verificationResponse.ok ||
          !verification ||
          typeof verification !== "object" ||
          !("paid" in verification) ||
          verification.paid !== true
        ) {
          throw new Error(
            verification &&
              typeof verification === "object" &&
              "error" in verification &&
              typeof verification.error === "string"
              ? verification.error
              : "Payment could not be verified.",
          );
        }

        const verified = verification as {
          reportUrl?: unknown;
          purchasedAt?: unknown;
          originalReportGeneratedAt?: unknown;
          reexaminationUsedAt?: unknown;
        };
        const verifiedReexaminationUsedAt =
          typeof verified.reexaminationUsedAt === "number"
            ? verified.reexaminationUsedAt
            : typeof verified.reexaminationUsedAt === "string"
              ? Number(verified.reexaminationUsedAt)
              : null;
        if (
          !existingPurchase &&
          verified.originalReportGeneratedAt
        ) {
          throw new Error(
            "This paid report was saved in local browser storage, but that saved copy is unavailable. Contact support for help.",
          );
        }

        if (existingPurchase) {
          const updatedPurchase = {
            ...existingPurchase,
            reexaminationUsedAt: Number.isFinite(
              verifiedReexaminationUsedAt,
            )
              ? verifiedReexaminationUsedAt
              : existingPurchase.reexaminationUsedAt,
          };
          const updatedRecords = savePurchaseRecord(records, updatedPurchase);
          const displayedReport =
            updatedPurchase.reexaminationReport ??
            updatedPurchase.originalReport;
          localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(displayedReport));
          setPurchaseRecords(updatedRecords);
          setReport(displayedReport);
          setUrl(displayedReport.url);
          setPhase("report");
          setUnlocked(true);
        } else {
          if (
            typeof verified.reportUrl !== "string" ||
            typeof verified.purchasedAt !== "number"
          ) {
            throw new Error("The verified purchase is missing its report details.");
          }

          setUrl(verified.reportUrl);
          setPhase("scanning");
          const reportResponse = await fetch("/api/audit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: verified.reportUrl,
              unlockSessionId: checkoutSessionId,
            }),
          });
          const reportResult: unknown = await reportResponse.json().catch(() => null);
          if (
            !reportResponse.ok ||
            !isAuditReport(reportResult) ||
            !reportResult.reportUnlocked
          ) {
            throw new Error(
              reportResult &&
                typeof reportResult === "object" &&
                "error" in reportResult &&
                typeof reportResult.error === "string"
                ? reportResult.error
                : "The paid report could not be generated.",
            );
          }

          const purchase: PurchaseRecord = {
            sessionId: checkoutSessionId,
            reportUrl: reportResult.url,
            purchasedAt: verified.purchasedAt,
            originalReport: reportResult,
            reexaminationUsedAt: Number.isFinite(
              verifiedReexaminationUsedAt,
            )
              ? verifiedReexaminationUsedAt
              : null,
          };
          const updatedRecords = savePurchaseRecord(records, purchase);
          localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(reportResult));
          setPurchaseRecords(updatedRecords);
          setReport(reportResult);
          setUnlocked(true);
          setPhase("report");
        }

        setPaywallOpen(false);
        window.history.replaceState({}, "", window.location.pathname);
        sessionStorage.removeItem("convaudit_paid_session");
      } catch (restoreError) {
        setPhase((current) => (current === "scanning" ? "idle" : current));
        setError(
          restoreError instanceof Error
            ? restoreError.message
            : "The saved report could not be restored.",
        );
      }
    }

    void restoreLocalReport();
  }, []);

  async function copyFix(leak: Leak) {
    try {
      await navigator.clipboard.writeText(leak.fix);
      setCopiedId(leak.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setError("Clipboard is blocked by your browser — select the snippet manually.");
    }
  }

  function reset() {
    setPhase("idle");
    setUrl("");
    setReport(null);
    setUnlocked(false);
    setError(null);
    setStepIdx(0);
    localStorage.removeItem(REPORT_STORAGE_KEY);
  }

  async function startCheckout() {
    if (!report || checkoutPending) return;
    setCheckoutPending(true);
    setError(null);

    try {
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportUrl: report.url }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Secure checkout could not be started.");
      if (!data.url) throw new Error("Secure checkout is unavailable.");
      window.location.assign(data.url);
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Secure checkout could not be started.",
      );
    } finally {
      setCheckoutPending(false);
    }
  }

  async function reexaminePurchase(purchase: PurchaseRecord) {
    if (reexaminationPending) return;
    setReexaminationPending(true);
    setError(null);

    try {
      const response = await fetch("/api/reexamine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: purchase.sessionId }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          result &&
            typeof result === "object" &&
            "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "The re-examination could not be completed.",
        );
      }

      if (
        !result ||
        typeof result !== "object" ||
        !("report" in result) ||
        !isAuditReport(result.report) ||
        !("reexaminationUsedAt" in result) ||
        typeof result.reexaminationUsedAt !== "number"
      ) {
        throw new Error("The re-examination returned an invalid report.");
      }

      const updatedPurchase: PurchaseRecord = {
        ...purchase,
        reexaminationUsedAt: result.reexaminationUsedAt,
        reexaminationReport: result.report,
      };
      const updatedRecords = savePurchaseRecord(purchaseRecords, updatedPurchase);
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(result.report));
      setPurchaseRecords(updatedRecords);
      setReport(result.report);
      setUnlocked(true);
      setPhase("report");
      requestAnimationFrame(() =>
        reportRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        }),
      );
    } catch (reexaminationError) {
      setError(
        reexaminationError instanceof Error
          ? reexaminationError.message
          : "The re-examination could not be completed.",
      );
    } finally {
      setReexaminationPending(false);
    }
  }

  async function runAudit(e: React.FormEvent) {
    e.preventDefault();
    if (phase === "scanning") return;
    const value = url.trim();
    if (!value) {
      setError("Paste a product page URL first — e.g. yourstore.com/products/aura-hoodie");
      return;
    }

    const purchasedPage = purchaseRecords.find(
      (purchase) =>
        normalizePageUrl(purchase.reportUrl) === normalizePageUrl(value),
    );
    if (purchasedPage) {
      const savedReport =
        purchasedPage.reexaminationReport ?? purchasedPage.originalReport;
      setError(null);
      setReport(savedReport);
      setUrl(savedReport.url);
      setUnlocked(true);
      setPhase("report");
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(savedReport));
      return;
    }

    setError(null);
    setUnlocked(false);
    setReport(null);
    setStepIdx(0);
    setPhase("scanning");

    const ticker = setInterval(() => setStepIdx((i) => Math.min(i + 1, SCAN_STEPS.length - 1)), 560);
    const started = Date.now();

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data.error ?? "The engine couldn't reach that page.");
      if (!isAuditReport(data)) {
        throw new Error("The engine returned an invalid report.");
      }

      // hold briefly so the checklist reads like a real scan
      const elapsed = Date.now() - started;
      if (elapsed < 2500) await new Promise((r) => setTimeout(r, 2500 - elapsed));

      clearInterval(ticker);
      setStepIdx(SCAN_STEPS.length - 1);
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(data));
      setReport(data);
      setUnlocked(Boolean(data.reportUnlocked));
      setPhase("report");
      requestAnimationFrame(() =>
        reportRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        }),
      );
    } catch (err) {
      clearInterval(ticker);
      setError(err instanceof Error ? err.message : "Something went wrong — try again.");
      setPhase("idle");
    }
  }

  return (
    <div>
      {/* input box with the traveling border beam */}
      <div className="relative rounded-2xl border border-hairline bg-surface/70 p-2 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.8)]">
        <BorderBeam borderRadius="1rem" />
        <form onSubmit={runAudit} className="relative rounded-xl border border-hairline bg-obsidian/90 p-4 sm:p-5">
          <label htmlFor="audit-url" className="sr-only">
            Product page URL
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <Input
                id="audit-url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError(null);
                }}
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                placeholder="https://yourstore.com/products/..."
                className="h-12 rounded-full border-hairline bg-obsidian pl-10 pr-4 text-base text-slate-100 placeholder:text-slate-600 focus-visible:ring-emerald-500/50"
              />
            </div>
            <ShimmerButton type="submit" loading={phase === "scanning"} className="h-12 shrink-0 px-7 text-base">
              {phase === "scanning" ? "Auditing…" : "Run Free Audit"}
              {phase !== "scanning" && <ChevronRight className="size-4" aria-hidden="true" />}
            </ShimmerButton>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-emerald-500" aria-hidden="true" /> No login, no install
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-3.5 text-emerald-500" aria-hidden="true" /> First results in ~30 seconds
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ScanSearch className="size-3.5 text-emerald-500" aria-hidden="true" /> Shopify · WooCommerce · Magento · BigCommerce · custom
            </span>
          </p>
          <p className="mt-3 border-t border-hairline pt-3 text-xs font-medium text-slate-400">
            The free audit shows the first 2 leaks. Pay $9 once per audit to unlock its full report and tailored fixes.
          </p>
          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
              {error}
            </p>
          )}
        </form>
      </div>

      <AnimatePresence mode="wait">
        {/* scan progress */}
        {phase === "scanning" && (
          <motion.div
            key="scan"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.35 }}
            className="mt-4 rounded-xl border border-hairline bg-surface/50 p-5"
            aria-live="polite"
          >
            <ul className="space-y-3">
              {SCAN_STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-3 text-sm">
                  <span className="grid size-5 place-items-center">
                    {i < stepIdx ? (
                      <Check className="size-4 text-emerald-400" aria-hidden="true" />
                    ) : i === stepIdx ? (
                      <Loader2
                        className={cn(
                          "size-4 text-emerald-400",
                          !prefersReducedMotion && "animate-spin",
                        )}
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="size-2.5 rounded-full border border-slate-700" />
                    )}
                  </span>
                  <span className={i <= stepIdx ? "text-slate-300" : "text-slate-600"}>{step}</span>
                  {i < stepIdx && <span className="ml-auto font-mono text-xs text-emerald-500">done</span>}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* report */}
        {phase === "report" && report && (
          <motion.div
            key="report"
            ref={reportRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }
            }
            className="mt-4 scroll-mt-24 rounded-2xl border border-hairline bg-surface/70 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Gauge className="size-3.5 text-emerald-400" aria-hidden="true" />
                <span className="font-mono">{hostOf(report.url)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {report.checksRun} checks · {report.engine}
                </span>
              </p>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-emerald-400 active:scale-[0.97]"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" /> Run another audit
              </button>
            </div>

            <div className="flex flex-col items-center gap-8 py-7 sm:flex-row">
              <ScoreDial score={report.score} />
              <FloatCard className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/6 px-5 py-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  <PulseGlow />
                  Audit summary
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Grade <span className="font-semibold text-amber-400">{report.grade}</span>
                  {" · "}{report.passedChecks ?? 0} checks passed
                  {" · "}{report.failedChecks ?? report.leaks.length} issues found
                </p>
              </FloatCard>
            </div>

            <h3 className="border-t border-hairline pt-5 font-display text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
              {unlocked ? "Full findings" : "Findings · first two free"}
            </h3>
            <div className="mt-4 space-y-3">
              {freeLeaks.map((leak) => (
                <LeakCard key={leak.id} leak={leak} onCopy={copyFix} copiedId={copiedId} />
              ))}

              {unlocked ? (
                <>
                  {lockedLeaks.map((leak) => (
                    <LeakCard key={leak.id} leak={leak} onCopy={copyFix} copiedId={copiedId} />
                  ))}
                  <p className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-emerald-400">
                    <Check className="size-3.5" aria-hidden="true" /> Full report unlocked — {report.leaks.length} findings, ranked by impact
                  </p>
                </>
              ) : (
                <div className="relative">
                  <div className="space-y-3" aria-hidden="true">
                    {lockedLeaks.map((leak) => (
                      <div key={leak.id} className="rounded-xl border border-hairline bg-obsidian/60 p-5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-surface" />
                          <div className="h-3.5 w-2/5 rounded bg-slate-700/70 blur-[3px]" />
                          <div className="ml-auto h-5 w-16 rounded-full bg-slate-700/70 blur-[3px]" />
                        </div>
                        <div className="mt-4 space-y-2">
                          <div className="h-2.5 w-full rounded bg-slate-700/60 blur-[3px]" />
                          <div className="h-2.5 w-4/5 rounded bg-slate-700/60 blur-[3px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 grid place-items-center rounded-xl bg-obsidian/30 backdrop-blur-[2px]">
                    <button
                      type="button"
                      onClick={() => setPaywallOpen(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-obsidian px-5 py-2.5 text-sm font-semibold text-emerald-300 shadow-lg shadow-black/40 transition-all hover:border-emerald-400/60 hover:bg-surface active:scale-[0.98]"
                    >
                      <Lock className="size-4" aria-hidden="true" />
                      Unlock Full Report — $9
                    </button>
                  </div>
                </div>
              )}
            </div>

            {purchasedReport && (
              <section className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-5">
                <h3 className="font-display text-base font-bold text-slate-100">
                  Your one-time re-examination
                </h3>
                {reexamination ? (
                  <div className="mt-3 space-y-4">
                    <p className="text-sm leading-relaxed text-slate-300">
                      Compared with your original report: score {purchasedReport.originalReport.score}
                      {" → "}{reexamination.score}. The comparison is based on the findings
                      detected in each scan.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { title: "Resolved", items: resolvedFindings, color: "text-emerald-300" },
                        { title: "Still present", items: remainingFindings, color: "text-amber-300" },
                        { title: "New findings", items: newFindings, color: "text-sky-300" },
                      ].map((group) => (
                        <div key={group.title} className="rounded-lg border border-hairline bg-obsidian/60 p-3">
                          <h4 className={`text-xs font-bold uppercase tracking-wide ${group.color}`}>
                            {group.title} · {group.items.length}
                          </h4>
                          {group.items.length ? (
                            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-400">
                              {group.items.map((item) => <li key={item.id}>{item.title}</li>)}
                            </ul>
                          ) : (
                            <p className="mt-2 text-xs text-slate-500">None</p>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500">
                      This re-examination has been used. It applies only to this product page.
                    </p>
                  </div>
                ) : purchasedReport.reexaminationUsedAt !== null ? (
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    The re-examination was already used, but its local comparison is unavailable.
                    This browser’s saved report data may have been cleared.
                  </p>
                ) : currentTime >= purchasedReport.purchasedAt &&
                  currentTime - purchasedReport.purchasedAt < REEXAMINATION_WINDOW_MS ? (
                  <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-xl text-sm leading-relaxed text-slate-400">
                      Re-scan this same product page once within 30 days of purchase and compare
                      resolved and remaining findings. Other pages are not included.
                    </p>
                    <button
                      type="button"
                      onClick={() => reexaminePurchase(purchasedReport)}
                      disabled={reexaminationPending}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-emerald-400 px-5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60"
                    >
                      {reexaminationPending ? "Re-examining…" : "Re-examine this page"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    The 30-day re-examination period has ended.
                  </p>
                )}
              </section>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* paywall */}
      <Dialog open={paywallOpen} onOpenChange={setPaywallOpen}>
        <DialogContent className="border-hairline bg-surface sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display tracking-tight">Unlock the full report</DialogTitle>
            <DialogDescription>
              {report
                ? `${lockedLeaks.length} more findings for ${hostOf(report.url)}, each with a copy-paste fix, ranked by revenue impact.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <button
              type="button"
              onClick={startCheckout}
              disabled={checkoutPending}
              className="flex w-full items-center justify-between gap-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-left transition-all hover:bg-emerald-500/20 active:scale-[0.99]"
            >
              <span>
                <span className="block font-display text-sm font-bold text-slate-100">
                  {checkoutPending ? "Opening secure checkout…" : "Unlock Full Report – $9"}
                </span>
                <span className="mt-0.5 block text-xs text-slate-400">
                  For this audit only, with one same-page re-examination within 30 days. No recurring subscription.
                </span>
              </span>
              <span className="font-display text-2xl font-extrabold text-emerald-400">$9</span>
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Secure payment is processed by Paddle. Your report is saved in this browser and unlocks after payment is confirmed.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}