import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Understand the limitations of ConvAudit scores, automated recommendations, revenue estimates, third-party links, and advertising.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <InfoPage
      title="Disclaimer"
      description="Please understand the scope and limitations of ConvAudit’s automated product-page reports before relying on them."
    >
      <InfoSection title="Automated analysis, not professional advice">
        <p>
          ConvAudit uses automated checks of the page content it can retrieve. A finding
          means a particular signal was or was not detected in the retrieved page; it
          does not prove that a page is defective or that a shopper will behave in a
          particular way. Pages that depend on client-side rendering, block automated
          requests, or change over time may produce incomplete or different results.
        </p>
        <p>
          Scores, priorities, and recommendations are general informational tools. They
          are not legal, accessibility, security, financial, or professional marketing
          advice. Review recommendations in context and consult an appropriate
          professional where needed.
        </p>
      </InfoSection>
      <InfoSection title="No promised business results">
        <p>
          ConvAudit does not guarantee increased sales, conversion rates, traffic,
          search rankings, or revenue. Any modeled impact, lift, score, or estimate in a
          report is illustrative and depends on assumptions; it is not a forecast or
          promise. Actual results vary with products, pricing, audience, implementation,
          market conditions, and many factors outside ConvAudit’s control.
        </p>
      </InfoSection>
      <InfoSection title="Third-party websites and services">
        <p>
          An audit checks publicly available page content and may not reflect the full
          experience, private content, current inventory, or the destination site’s
          policies. ConvAudit does not own or control third-party websites linked from
          this service and is not responsible for their content, availability, or
          privacy practices. A link is provided for convenience and does not imply
          endorsement.
        </p>
      </InfoSection>
      <InfoSection title="Advertising and endorsements">
        <p>
          ConvAudit does not currently display third-party ads or use affiliate links.
          If advertising or affiliate relationships are introduced, they will be
          identified where required and this disclosure will be updated. An advertisement
          or paid placement, if shown in the future, will not mean that ConvAudit
          independently verifies or endorses the advertiser’s claims.
        </p>
      </InfoSection>
      <InfoSection title="Contact">
        <p>
          If you have questions about this disclaimer or a report, please use our{" "}
          <a href="/contact" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Contact Us page
          </a>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
}
