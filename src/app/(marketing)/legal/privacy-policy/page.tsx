import type { Metadata } from "next";

import { LegalDocument, type LegalSection } from "@/features/marketing/components/legal-document";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Aster collects, why, and the controls you have.",
};

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "Aster Labs, Inc. (\"Aster\") builds a code studio used by developers around the world. This policy explains what personal data we collect, how we use it, and the choices you have.",
      "We collect the minimum needed to run the product. Your code is yours: we do not sell it, and we do not use it to train foundation models.",
    ],
  },
  {
    id: "data-we-collect",
    title: "Data we collect",
    bullets: [
      "Account data: name, email address, profile image and authentication identifiers from Clerk or GitHub.",
      "Project data: files, folders, conversation messages and settings you create in a workspace.",
      "Usage data: pages and features used, approximate performance metrics, device and browser type, and error reports.",
      "Billing data: plan, seat count, invoices and the last four digits of a payment method. Full card details are handled by our payment processor and never touch our servers.",
      "Support data: messages you send to us and any files you choose to attach.",
    ],
  },
  {
    id: "how-we-use",
    title: "How we use data",
    paragraphs: [
      "We use personal data to provide and secure the Service, authenticate users, execute AI requests, process payments, provide support, monitor reliability, and improve the product.",
      "We rely on contract necessity for most processing (running the Service you signed up for), legitimate interests for security and product improvement, and consent where required by law, such as optional marketing email.",
    ],
  },
  {
    id: "ai-processing",
    title: "AI processing",
    paragraphs: [
      "When you ask the assistant to do something, the relevant parts of your project — files you have open, files the agent selects, and your message — are sent to a model provider. Today we use Anthropic and Google, and may add providers with comparable terms.",
      "Our agreements with model providers prohibit training their foundation models on customer data submitted through their commercial APIs. Prompts and responses may be retained for a limited period for abuse monitoring, as described by each provider.",
      "You can bring your own API key on paid plans, in which case your data is governed by your agreement with that provider. Aster does not see your key after it is stored encrypted.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    paragraphs: [
      "We use strictly necessary cookies for authentication and session management. We use first-party product analytics to understand which features are used and where the product breaks.",
      "We do not sell personal data or share it with advertising networks. You can block non-essential cookies in your browser without breaking the editor.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing and subprocessors",
    paragraphs: [
      "We share data with service providers that help us run Aster, including authentication (Clerk), database and realtime infrastructure (Convex), hosting and delivery, payments, error monitoring (Sentry), email and AI model providers. Each is bound by a data processing agreement.",
      "We may disclose data if required by law or to protect the rights, safety and security of Aster, our customers or the public. If we are acquired or merged, data may transfer as part of that transaction, subject to this policy.",
    ],
  },
  {
    id: "security",
    title: "Security",
    paragraphs: [
      "Data is encrypted in transit using TLS and at rest with provider-managed encryption. Access to production systems is limited, logged and reviewed. Workspaces are isolated, and credentials for third-party integrations are scoped and stored encrypted.",
      "No system is perfect. If we become aware of a breach affecting your personal data, we will notify you and the relevant authorities without undue delay, as required by law.",
    ],
  },
  {
    id: "retention",
    title: "Retention",
    paragraphs: [
      "We retain account and project data for as long as your account is active. If you delete your account, project data is deleted within 30 days, and residual backups are purged within 90 days. Billing and security logs may be retained longer where required by law.",
      "You can delete individual projects and conversations at any time from the product.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    paragraphs: [
      "Depending on where you live, you may have the right to access, correct, export or delete your personal data, to object to or restrict certain processing, and to withdraw consent. You can exercise most of these directly in account settings.",
      "To make a request, email privacy@aster.dev. We will verify your identity and respond within the timeframe required by applicable law. If you are in the EEA or UK, you also have the right to complain to your local supervisory authority.",
    ],
  },
  {
    id: "international",
    title: "International transfers",
    paragraphs: [
      "Aster is based in the United States and processes data there and in the regions where our providers operate. Where we transfer personal data from the EEA, UK or Switzerland, we rely on appropriate safeguards such as the European Commission's Standard Contractual Clauses.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paragraphs: [
      "The Service is not directed to children under 13, and we do not knowingly collect personal data from them. If you believe a child has provided us with personal data, contact privacy@aster.dev and we will delete it.",
    ],
  },
  {
    id: "changes",
    title: "Changes and contact",
    paragraphs: [
      "We may update this policy as the product evolves. Material changes will be announced in the product or by email. The \"last updated\" date at the top of this page always reflects the current version.",
      "Aster Labs, Inc., 5678 Dupont Hwy, Dover, DE 19901, United States. Privacy questions: privacy@aster.dev.",
    ],
  },
];

const PrivacyPage = () => {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Privacy Policy"
      updated="November 30, 2026"
      intro="Your code is yours. This page explains what we collect, why we collect it, where it goes, and how to get it back or delete it."
      sections={sections}
    />
  );
};

export default PrivacyPage;
