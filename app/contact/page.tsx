import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { InfoPage, InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact ConvAudit about product feedback, billing, privacy, or questions about an ecommerce audit.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <InfoPage
      title="Contact Us"
      description="Send our team a question, report a problem, or share feedback about your ConvAudit experience."
    >
      <InfoSection title="Send a message">
        <p>
          Use the form for product questions, feedback, billing questions, or privacy
          requests. Include enough detail for us to understand the issue, but do not send
          passwords, payment-card details, or other sensitive information.
        </p>
        <ContactForm />
      </InfoSection>
      <InfoSection title="What happens next">
        <p>
          Your message and reply address are sent to ConvAudit’s support inbox through our
          configured email delivery provider so we can respond. We use the information for
          that conversation, not to subscribe you to promotional messages. See our{" "}
          <a href="/privacy" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
            Privacy Policy
          </a>{" "}
          for more about handling and retention.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
