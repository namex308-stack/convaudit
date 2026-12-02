"use client";

import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Testimonial {
  quote: string;
  metric: string;
  name: string;
  role: string;
  initials: string;
}

const ROW_A: Testimonial[] = [
  {
    quote:
      "The audit called out our hidden shipping costs in the first thirty seconds. One line under the price, and checkout completion jumped 34% in two weeks.",
    metric: "+34% checkout completion",
    name: "Maya Okafor",
    role: "Founder, Ember & Oak",
    initials: "MO",
  },
  {
    quote:
      "We'd burned $60k on Meta before anyone thought to look at the product page itself. The schema fix alone paid for the year.",
    metric: "+1.2% CR lift",
    name: "Daniel Reyes",
    role: "Head of Growth, Trailhead Supply",
    initials: "DR",
  },
  {
    quote:
      "The sticky mobile buy bar felt too simple to matter. It matters. That single fix is worth about $8,400 a month at our volume.",
    metric: "+$8.4k/mo recovered",
    name: "Priya Nair",
    role: "Founder, Sable Skin",
    initials: "PN",
  },
  {
    quote:
      "The report reads like a to-do list written by someone who actually runs a store. We fixed the top three leaks in one afternoon.",
    metric: "−41% PDP bounce",
    name: "Tomás Ferreira",
    role: "E-com Lead, Casa Lumen",
    initials: "TF",
  },
];

const ROW_B: Testimonial[] = [
  {
    quote:
      "Two years of 'we should optimize someday'. ConvAudit turned it into a forty-minute sprint with a dollar number attached to every fix.",
    metric: "0.9% → 2.3% CR",
    name: "Hannah Weiss",
    role: "Founder, North Loom",
    initials: "HW",
  },
  {
    quote:
      "The trust-strip snippet was literally copy-paste. Add-to-cart went up, and support tickets about returns dropped by half.",
    metric: "+22% add-to-cart",
    name: "Marcus Bell",
    role: "Ops, Peak Fuel",
    initials: "MB",
  },
  {
    quote:
      "I can't afford an agency. This felt like hiring a CRO consultant for the price of lunch — except it showed its work.",
    metric: "3 fixes in 1 hour",
    name: "Lena Kovač",
    role: "Solo founder, ByLena",
    initials: "LK",
  },
  {
    quote:
      "Product schema was completely broken on our headless build. Fixed it with their snippet, and our pages finally show price and stars in Google.",
    metric: "+61% organic PDP clicks",
    name: "Aiden Cole",
    role: "Marketing, Vector Goods",
    initials: "AC",
  },
];

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="w-85 shrink-0 rounded-xl border border-hairline bg-surface p-5 sm:w-95">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-0.5" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="size-3.5 fill-emerald-400 text-emerald-400" aria-hidden="true" />
          ))}
        </div>
        <Badge
          variant="outline"
          className="border-emerald-500/30 bg-emerald-500/5 font-display text-xs font-bold text-emerald-400"
        >
          {t.metric}
        </Badge>
      </div>
      <blockquote className="mt-3.5 text-sm leading-relaxed text-slate-300">“{t.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full border border-hairline bg-obsidian font-display text-xs font-bold text-emerald-300">
          {t.initials}
        </span>
        <span>
          <span className="block text-sm font-semibold text-slate-200">{t.name}</span>
          <span className="block text-xs text-slate-500">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialsMarquee() {
  return (
    <div className="group/marquee space-y-4" aria-label="Verified results from audited stores">
      <div className="mask-fade-x overflow-hidden">
        <div className="flex w-max animate-marquee gap-4 group-hover/marquee:[animation-play-state:paused]">
          {[...ROW_A, ...ROW_A].map((t, i) => (
            <Card key={`a-${t.name}-${i}`} t={t} />
          ))}
        </div>
      </div>
      <div className="mask-fade-x overflow-hidden">
        <div className="flex w-max animate-marquee-reverse gap-4 group-hover/marquee:[animation-play-state:paused]">
          {[...ROW_B, ...ROW_B].map((t, i) => (
            <Card key={`b-${t.name}-${i}`} t={t} />
          ))}
        </div>
      </div>
    </div>
  );
}
