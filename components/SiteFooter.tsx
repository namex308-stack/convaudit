import { ScanSearch } from "lucide-react";
import Link from "next/link";

const links = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-obsidian">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-[1fr_2fr] sm:items-center">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-display font-extrabold text-slate-200">
            <ScanSearch className="size-4 text-emerald-400" aria-hidden="true" />
            ConvAudit
          </Link>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            Practical product-page audits to help ecommerce teams spot buyer friction.
          </p>
        </div>
        <div className="sm:justify-self-end">
          <nav aria-label="Company and legal" className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-slate-400 sm:grid-cols-3">
            {links.map((link) => (
              <a key={link.href} href={link.href} className="transition-colors hover:text-slate-100">
                {link.label}
              </a>
            ))}
          </nav>
          <p className="mt-6 text-sm text-slate-600 sm:text-right">© 2026 ConvAudit</p>
        </div>
      </div>
    </footer>
  );
}
