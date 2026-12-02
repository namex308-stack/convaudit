import type { Metadata } from "next";
import { InfoList, InfoPage, InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the terms for using ConvAudit product-page audits, paid reports, and related services.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Service"
      description="These terms govern your access to and use of the ConvAudit website, audit tools, and report purchases."
    >
      <InfoSection title="Using ConvAudit">
        <p>
          By using ConvAudit, you agree to these terms. If you do not agree, do not use the
          service. You must be able to form a binding agreement under the laws that apply
          to you. ConvAudit may update these terms; continued use after an update means
          you accept the revised terms.
        </p>
        <p>
          ConvAudit provides automated checks of publicly accessible ecommerce product
          pages. You are responsible for submitting only URLs that you are authorized to
          request and for complying with the destination website’s terms and access
          controls.
        </p>
      </InfoSection>
      <InfoSection title="Acceptable use">
        <p>You agree not to:</p>
        <InfoList>
          <li>use the service in violation of any law or another party’s rights;</li>
          <li>submit credentials, private URLs, or content you are not allowed to share;</li>
          <li>attempt to disrupt, overload, reverse engineer, or bypass security controls;</li>
          <li>use automated access in a way that harms the service or third-party websites; or</li>
          <li>misrepresent ConvAudit findings as a guarantee or independent certification.</li>
        </InfoList>
      </InfoSection>
      <InfoSection title="Reports and payments">
        <p>
          ConvAudit currently shows the first 2 audit leaks at no charge. A one-time
          payment of $9 USD unlocks the full report and tailored fixes for that audit
          only; it is not a recurring subscription. Payment is processed through Paddle;
          by proceeding to checkout, you also agree to any applicable{" "}
          <a href="https://www.paddle.com/legal/terms" target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Paddle terms
          </a>
          .
        </p>
        <p>
          A full report is unlocked after payment is confirmed. A report is for the
          submitted page and audit run; it is not a promise of future monitoring,
          guaranteed availability, or access to a ConvAudit account. Each paid report
          includes one free re-examination of that same product page, available for 30
          days from purchase. The comparison identifies original findings no longer
          detected, findings still detected, and any newly detected findings. It cannot
          be used for a different URL, page, or product, and is consumed when a successful
          re-examination is completed.
        </p>
        <p>
          Audit reports and comparison data are kept in local browser storage rather than
          a ConvAudit report database. Clearing that browser data may remove the original
          report needed for comparison and prevent recovery of a saved report. The
          re-examination allowance is verified against the associated Paddle
          transaction and purchase record.
          Contact us with billing or access questions. Nothing in these terms removes
          consumer rights or remedies that cannot legally be excluded.
        </p>
      </InfoSection>
      <InfoSection title="Intellectual property and your content">
        <p>
          ConvAudit and its original site materials, software, and branding are owned by
          ConvAudit or its licensors and are protected by applicable intellectual-property
          laws. These terms give you a limited, personal, non-exclusive, non-transferable
          right to use the service for its intended purpose.
        </p>
        <p>
          You retain your rights in URLs and content you submit. You grant ConvAudit
          permission to process them only as reasonably necessary to perform the audit,
          display the report, and operate or secure the service as described in the{" "}
          <a href="/privacy" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Privacy Policy
          </a>
          .
        </p>
      </InfoSection>
      <InfoSection title="Availability, warranty, and liability">
        <p>
          The service and reports are provided on an “as available” basis. To the extent
          permitted by law, ConvAudit disclaims implied warranties, including
          merchantability, fitness for a particular purpose, and non-infringement. We do
          not warrant that every website can be reached, every signal will be detected, or
          every recommendation will be suitable for your business.
        </p>
        <p>
          To the extent permitted by law, ConvAudit will not be liable for indirect,
          incidental, special, consequential, or punitive damages, or for lost profits,
          revenue, data, or goodwill arising from use of the service. These terms do not
          exclude liability that applicable law does not allow to be excluded.
        </p>
      </InfoSection>
      <InfoSection title="Suspension and contact">
        <p>
          We may limit or suspend access when reasonably needed to protect the service,
          users, or third parties, address misuse, or comply with law. You may stop using
          ConvAudit at any time.
        </p>
        <p>
          Questions about these terms can be sent through the{" "}
          <a href="/contact" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Contact Us page
          </a>
          . These terms do not limit any rights you have under mandatory local law.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
