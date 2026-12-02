import type { Metadata } from "next";
import { InfoList, InfoPage, InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how ConvAudit handles product-page URLs, audit reports, contact messages, payments, browser storage, cookies, and advertising.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      description="This policy explains what information ConvAudit processes when you browse the site, request an audit, contact us, or purchase a report."
    >
      <InfoSection title="Information you provide">
        <InfoList>
          <li>
            <strong className="text-slate-200">Audit requests:</strong> the public product-page
            URL you submit. Our audit service requests the page’s publicly available HTML
            to run its checks.
          </li>
          <li>
            <strong className="text-slate-200">Contact messages:</strong> your name, email
            address, selected topic, and message. These are sent to our configured email
            delivery provider and support inbox so we can respond.
          </li>
          <li>
            <strong className="text-slate-200">Purchases:</strong> checkout is handled by
            Paddle, which processes payment and checkout information. ConvAudit stores the
            transaction reference, associated report URL, and re-examination status in
            Supabase Postgres to verify access. We do not ask you to enter card details
            into ConvAudit.
          </li>
        </InfoList>
      </InfoSection>
      <InfoSection title="How information is used">
        <p>We use information to provide and maintain the service, including to:</p>
        <InfoList>
          <li>fetch and analyze the product page URL you request;</li>
          <li>display the resulting audit and verify payment before unlocking a report;</li>
          <li>reply to support, billing, feedback, and privacy messages; and</li>
          <li>protect the service, diagnose failures, and meet applicable legal obligations.</li>
        </InfoList>
        <p>
          ConvAudit does not currently require an account or maintain a user profile.
          Audit reports, purchase references, and any re-examination comparison are saved
          in your browser’s local storage so they remain available on that browser. This
          is browser storage, not a cookie, and ConvAudit does not keep the report results
          in a server-side report database. Clearing the browser’s site data removes these
          saved copies.
        </p>
      </InfoSection>
      <InfoSection title="Service providers and sharing">
        <p>
          We share information only as needed to operate the service, fulfill a request, or
          comply with law. This includes the hosting provider that serves the site and API,
          the audit engine that retrieves the public page, Paddle for checkout and payment
          confirmation, Supabase Postgres for purchase-state records, and our configured
          email delivery provider for contact messages. These providers process
          information under their own privacy terms and service arrangements.
        </p>
        <p>
          Submitting a URL sends it to our audit service, which makes a request to that
          public website. The website may receive ordinary connection information such as
          the request IP address and user-agent. Only submit URLs you are authorized to
          share. We do not sell personal information.
        </p>
        <p>
          We do not currently use third-party behavioral analytics or advertising tags on
          ConvAudit. Hosting and service providers may process basic technical information
          in their infrastructure logs for security and operation; their own retention
          practices apply.
        </p>
      </InfoSection>
      <InfoSection title="Cookies, browser storage, and advertising">
        <p>
          ConvAudit does not currently set advertising cookies or use cookies for
          cross-site ad personalization. The report and payment-session reference described
          above use local storage in your browser. Paddle’s hosted checkout may use
          cookies or similar technologies for payment, security, and checkout functions;
          review{" "}
          <a href="https://www.paddle.com/legal/privacy" target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Paddle’s Privacy Policy
          </a>{" "}
          for its practices.
        </p>
        <p>
          ConvAudit does not currently display Google AdSense ads. If advertising is added,
          Google and its partners may use cookies or similar technologies to serve, limit,
          and measure ads, including personalized ads based on visits to this and other
          sites. Google explains its advertising technologies in its{" "}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            advertising technologies information
          </a>
          . Users can review or change ad personalization in{" "}
          <a href="https://adssettings.google.com/" target="_blank" rel="noreferrer" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Google Ads Settings
          </a>
          . This policy will be updated if advertising is enabled; any required consent
          controls will be provided where applicable.
        </p>
      </InfoSection>
      <InfoSection title="Retention and your choices">
        <p>
          ConvAudit does not currently keep audit reports in a persistent account database.
          Supabase Postgres stores the Paddle transaction reference, purchase URL, and
          status/time of the included re-examination so that the one-use, 30-day allowance
          can be checked; the report and comparison themselves remain in your browser’s
          local storage.
          Contact messages may remain in the support inbox for as long as needed to respond,
          handle related follow-up, and maintain appropriate business records. Payment
          transaction records are retained by Paddle and may be retained by ConvAudit as
          necessary for accounting, support, or legal requirements.
        </p>
        <p>
          You may request access to, correction of, or deletion of personal information
          that ConvAudit controls, subject to legal and operational exceptions. Contact us
          through the{" "}
          <a href="/contact" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Contact Us page
          </a>{" "}
          and identify the request. You can clear browser local storage using your
          browser’s site-data controls. Paddle and other providers handle requests about
          information they control under their own policies.
        </p>
      </InfoSection>
      <InfoSection title="Children, security, and policy updates">
        <p>
          ConvAudit is a business tool and is not directed to children. We take reasonable
          steps to protect information handled by the service, but no internet transmission
          or storage system can be guaranteed completely secure.
        </p>
        <p>
          We may update this policy as the service changes or legal requirements evolve.
          The “Last updated” date above indicates the most recent revision. For privacy
          questions or requests, use the{" "}
          <a href="/contact" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            contact form
          </a>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
}
