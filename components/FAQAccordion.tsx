"use client";

import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Which store platforms do you support?",
    a: "ConvAudit supports Shopify, WooCommerce, Magento, BigCommerce, Salla / Zid, and custom stores. Any publicly accessible product page can be audited.",
  },
  {
    q: "Why do I need no store login or code?",
    a: "ConvAudit inspects the public HTML visible to shoppers, so it needs no store login, plugin, app installation, or code changes.",
  },
  {
    q: "How is estimated revenue impact calculated?",
    a: "The audit ranks each finding by a conversion-impact percentage, then applies it to a modeled monthly store revenue baseline to estimate potential lift. It is a projection for prioritizing fixes, not a sales guarantee.",
  },
  {
    q: "Is the $9 report a subscription?",
    a: "No. The free audit shows the first 2 leaks. A one-time $9 payment unlocks the full report and tailored fixes for that audit only; it is not a recurring subscription. It also includes one re-examination of the same product page within 30 days, with a comparison of resolved, remaining, and newly detected findings. Other pages or products are not included.",
  },
  {
    q: "Where is my report and re-examination comparison saved?",
    a: "The report and comparison are saved in local storage in your browser, not in a ConvAudit account. Clearing this browser’s site data can remove the report needed for comparison. The one-time re-examination allowance is checked against your Paddle transaction and purchase record.",
  },
];

export function FAQAccordion() {
  return (
    <div className="w-full divide-y divide-hairline border-y border-hairline">
      {FAQS.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-base font-semibold tracking-tight text-slate-200 marker:hidden hover:text-emerald-300">
            {f.q}
            <ChevronDown className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="pb-5 text-sm leading-relaxed text-slate-400">{f.a}</p>
        </details>
      ))}
    </div>
  );
}