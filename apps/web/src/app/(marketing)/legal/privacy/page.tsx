import type { Metadata } from "next";

import { LegalDocument } from "@/features/marketing/components/legal-document";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", description: "How Umuhanga handles your data and your code." };

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      updated="3 December 2026"
      intro={<>This policy is a working draft during early access and will be reviewed before general availability. The commitments below already guide how we build.</>}
      sections={[
        {
          id: "summary",
          title: "The short version",
          body: (
            <ul>
              <li>We collect what we need to run your account and the product, and nothing to sell.</li>
              <li>Your code is used to answer your requests, never to train models.</li>
              <li>You can export or delete your data at any time.</li>
            </ul>
          ),
        },
        {
          id: "collect",
          title: "What we collect",
          body: (
            <ul>
              <li><strong>Account details</strong>, your name, email address and sign-in method.</li>
              <li><strong>Project data</strong>, files and settings you store in cloud projects.</li>
              <li><strong>Connected accounts</strong>, if you sign in with Google or GitHub, the identifiers and access tokens they issue. The GitHub token is used only for the imports, pushes and pulls you start.</li>
              <li><strong>Server logs</strong>, request records and errors that help us keep the service running. We do not use third-party analytics.</li>
            </ul>
          ),
        },
        {
          id: "code",
          title: "Your code and AI requests",
          body: (
            <p>
              When you use AI features, the context needed for that request, such as the file you are editing or code you
              mention, is sent to the model provider you use. We do not use your code to train models, and we choose
              providers that agree not to either. If you connect your own API key, requests go to your provider under your
              agreement with them.
            </p>
          ),
        },
        {
          id: "sharing",
          title: "Who we share data with",
          body: <p>Only the infrastructure and model providers needed to run Umuhanga, under contracts that limit their use to providing the service. We do not sell personal data.</p>,
        },
        {
          id: "retention",
          title: "Retention and deletion",
          body: <p>We keep account and project data while your account is active. Delete a project and it is removed; delete your account and your data is erased within 30 days, except where the law requires us to keep records.</p>,
        },
        {
          id: "rights",
          title: "Your rights",
          body: <p>You can access, correct, export or delete your personal data. Settings has a one-click export of everything we store for you, and a button to delete your account. Rwanda&apos;s data protection law (Law Nº 058/2021) and other laws where you live may give you further rights.</p>,
        },
        {
          id: "contact",
          title: "Contact",
          body: <p>Questions about privacy? Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>,
        },
      ]}
    />
  );
}
