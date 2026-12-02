import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { PaddleProvider } from "@/components/PaddleProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://convaudit.com"),
  title: { default: "ConvAudit", template: "%s · ConvAudit" },
  description: "Instant e-commerce product page conversion audits.",
};

export const viewport: Viewport = {
  themeColor: "#070B14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable}`}>
      <body suppressHydrationWarning className="min-h-screen bg-obsidian font-sans text-slate-200">
        {children}
        <SiteFooter />
        <PaddleProvider
          clientToken={process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN}
          environment={process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT}
        />
      </body>
    </html>
  );
}