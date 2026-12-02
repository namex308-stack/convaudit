import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn what ConvAudit checks, who it is for, and how our ecommerce product-page audits work.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <InfoPage
      title="About Us"
      description="ConvAudit helps ecommerce teams find practical ways to make product pages clearer and easier to buy from."
    >
      <InfoSection title="A focused tool for product-page improvements">
        <p>
          A product page has to answer a shopper’s questions quickly: what is being sold, how
          to buy it, when it will arrive, and what happens if it is not right. ConvAudit is
          built to help merchants spot when those answers may be missing or hard to find.
        </p>
        <p>
          Enter a publicly accessible product-page URL and ConvAudit checks the page HTML
          for signals such as a purchase action, product structured data, shipping and
          returns information, and customer-review cues. The report organizes detected
          issues into findings and suggests potential improvements.
        </p>
      </InfoSection>
      <InfoSection title="Who ConvAudit is for">
        <p>
          The service is intended for store owners, ecommerce operators, designers, and
          marketers who want a quick first look at a product page without installing a
          plugin or granting access to a store account. The page must be publicly reachable
          for the audit service to inspect it.
        </p>
        <p>
          ConvAudit does not edit your storefront, log in to your ecommerce platform, or
          run controlled experiments with your shoppers. It is an analysis aid, not a
          substitute for customer research, accessibility testing, or measured conversion
          experiments.
        </p>
      </InfoSection>
      <InfoSection title="How to use an audit">
        <p>
          Treat findings as a prioritized checklist. Confirm each suggestion against your
          own product, customers, brand, and operational policies before making changes.
          A page-level signal can help identify something worth investigating, but it does
          not explain every shopper’s decision.
        </p>
        <p>
          The free audit shows the first 2 leaks. The full report and tailored fixes for
          that audit are available for a one-time $9 payment. The payment unlocks that
          audit only; ConvAudit does not offer a recurring subscription for it. A paid report also includes one re-examination of
          the same product page within 30 days, with a comparison showing detected issues
          that were resolved, remain, or are newly found. It does not cover another page
          or product.
        </p>
      </InfoSection>
      <InfoSection title="Our approach">
        <p>
          We aim to make the output understandable and actionable: identify the page
          element, explain why it may matter to a shopper, and offer a practical next step.
          Scores and recommendations are generated from automated checks and should be
          interpreted as directional guidance, not a guarantee of business results.
        </p>
        <p>
          Questions, corrections, or product feedback are welcome on our{" "}
          <a href="/contact" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Contact Us page
          </a>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
}
