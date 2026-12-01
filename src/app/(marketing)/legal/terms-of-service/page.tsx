import type { Metadata } from "next";

import { LegalDocument, type LegalSection } from "@/features/marketing/components/legal-document";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of Aster.",
};

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreement to these terms",
    paragraphs: [
      "These Terms of Service (\"Terms\") are a legal agreement between you and Aster Labs, Inc. (\"Aster\", \"we\", \"us\"). They govern your access to and use of the Aster website, cloud studio, desktop application, APIs and any related services (together, the \"Service\").",
      "By creating an account or using the Service, you agree to these Terms. If you are using Aster on behalf of a company, you represent that you have authority to bind that company, and \"you\" refers to both you and the company.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts and eligibility",
    paragraphs: [
      "You must be at least 13 years old, and old enough to consent to data processing in your jurisdiction, to use the Service. If you are under 18, you may use Aster only with the involvement of a parent or guardian.",
      "You are responsible for the activity in your account, for keeping your credentials secure, and for ensuring that the information you provide is accurate. Notify us immediately at security@aster.dev if you suspect unauthorized access.",
    ],
  },
  {
    id: "service",
    title: "The service and acceptable use",
    paragraphs: [
      "Aster provides a browser-based development environment, AI-assisted coding tools and related infrastructure. Features may change as we improve the product. We aim to announce material removals in advance.",
      "You may not use the Service to:",
    ],
    bullets: [
      "Violate any law or the rights of others, including intellectual property and privacy rights.",
      "Generate or distribute malware, phishing content, or code intended to cause harm.",
      "Attempt to access another customer's workspace, credentials or data.",
      "Reverse engineer, scrape or resell the Service except as permitted by applicable law.",
      "Circumvent usage limits, billing controls or model safety systems.",
      "Use the Service to build products that materially compete with Aster using extracted model outputs or non-public interfaces.",
    ],
  },
  {
    id: "your-content",
    title: "Your content and projects",
    paragraphs: [
      "You retain all rights to the code, files, prompts and other materials you create or upload to the Service (\"Your Content\"). We do not claim ownership of Your Content.",
      "You grant us a limited licence to host, process, transmit and display Your Content solely to provide the Service. This includes sending the portions of your project that you or the agent select as context to the model providers that power the Service.",
      "You are responsible for Your Content and for having the rights necessary to use it. You may export your projects at any time. If you delete your account, we will delete Your Content within 30 days, except where we must retain it for legal, security or backup purposes.",
    ],
  },
  {
    id: "ai-output",
    title: "AI-generated output",
    paragraphs: [
      "The Service uses third-party large language models. AI output may be inaccurate, incomplete or insecure. You are responsible for reviewing, testing and approving any code before you deploy it.",
      "Subject to your compliance with these Terms, we assign to you any rights we may have in the output generated specifically for you. We do not guarantee that output is unique or that it does not resemble code generated for another customer.",
      "The agent can modify files and run commands in your sandbox. Treat it as a capable collaborator, not an authority. Review diffs and keep backups of anything irreplaceable.",
    ],
  },
  {
    id: "billing",
    title: "Plans, billing and cancellation",
    paragraphs: [
      "Paid plans are billed in advance on a monthly or annual basis. Prices are exclusive of taxes, which you are responsible for, except where we are required to collect them. Annual plans renew automatically unless cancelled before the renewal date.",
      "You can change or cancel your plan at any time from the billing settings. Cancellation takes effect at the end of the current billing period. We do not provide prorated refunds except where required by law or stated in a separate written agreement.",
      "If payment fails, we may suspend paid features after notice. We will not delete your projects solely because a payment fails without giving you a reasonable opportunity to export them.",
    ],
  },
  {
    id: "beta",
    title: "Beta features and previews",
    paragraphs: [
      "We may label features as alpha, beta or preview. These are provided as-is, may be unstable, and may be changed or withdrawn at any time. Do not rely on beta features for production-critical work.",
    ],
  },
  {
    id: "ip",
    title: "Our intellectual property",
    paragraphs: [
      "The Service, including the Aster name, logo, interface, documentation and underlying software, is owned by Aster Labs, Inc. and its licensors. These Terms do not grant you any right to use our trademarks or branding without written permission.",
      "If you send us feedback, you grant us a perpetual, royalty-free licence to use it to improve the Service. We will not publicly attribute feedback to you without your consent.",
    ],
  },
  {
    id: "termination",
    title: "Suspension and termination",
    paragraphs: [
      "You may stop using the Service at any time. We may suspend or terminate your access if you materially breach these Terms, if required by law, or if your use poses a security or legal risk to us or others.",
      "Where practical, we will give you notice and a chance to export Your Content. For serious security or illegal-activity issues, we may act immediately.",
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers and limitation of liability",
    paragraphs: [
      "The Service is provided \"as is\" and \"as available\". To the maximum extent permitted by law, we disclaim all implied warranties, including merchantability, fitness for a particular purpose and non-infringement. We do not warrant that the Service will be uninterrupted, error-free or that AI output will meet your requirements.",
      "To the maximum extent permitted by law, Aster will not be liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, revenue, data or goodwill. Our aggregate liability for any claim relating to the Service will not exceed the greater of (a) the amount you paid us in the 12 months before the claim or (b) USD 100.",
      "Some jurisdictions do not allow these limitations, so parts of this section may not apply to you.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    paragraphs: [
      "We may update these Terms from time to time. If a change is material, we will notify you by email or in the product at least 14 days before it takes effect. Continued use after the effective date means you accept the updated Terms.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "Aster Labs, Inc., 5678 Dupont Hwy, Dover, DE 19901, United States. For legal notices, email legal@aster.dev. For security reports, email security@aster.dev.",
    ],
  },
];

const TermsPage = () => {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Terms of Service"
      updated="November 30, 2026"
      intro="Plain-language rules for using Aster. We have tried to keep them readable: build things, respect other people, and do not abuse the platform or the models behind it."
      sections={sections}
    />
  );
};

export default TermsPage;
