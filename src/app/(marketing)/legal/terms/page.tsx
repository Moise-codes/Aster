import type { Metadata } from "next";

import { LegalDocument } from "@/features/marketing/components/legal-document";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of service", description: "The terms for using Umuhanga." };

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      updated="3 December 2026"
      intro={<>These terms are a working draft during early access and will be finalised before general availability.</>}
      sections={[
        {
          id: "agreement",
          title: "Agreement",
          body: <p>By creating an account or using Umuhanga you agree to these terms. If you use it on behalf of an organisation, you confirm you can accept them for that organisation.</p>,
        },
        {
          id: "early-access",
          title: "Early access",
          body: <p>Umuhanga is in early access. Features may change, and the service may be interrupted while we build it. Keep your own copies of anything important, for example in a Git repository.</p>,
        },
        {
          id: "your-content",
          title: "Your content",
          body: <p>You own your code and content. You give us permission to store and process it only to provide the service to you, including sending request context to model providers.</p>,
        },
        {
          id: "ai-output",
          title: "AI output",
          body: <p>AI suggestions can be wrong. Review changes before you use them, especially for security, licensing and correctness. You are responsible for the code you ship.</p>,
        },
        {
          id: "acceptable-use",
          title: "Acceptable use",
          body: (
            <ul>
              <li>Do not use Umuhanga to break the law or harm others.</li>
              <li>Do not attempt to disrupt, overload or gain unauthorised access to the service.</li>
              <li>Do not use the service to build malware or to attack systems you are not authorised to test.</li>
            </ul>
          ),
        },
        {
          id: "plans",
          title: "Plans and payment",
          body: <p>The Hobby plan is free. Paid plans, when they open, will be billed in advance and can be cancelled at any time; cancellation takes effect at the end of the billing period.</p>,
        },
        {
          id: "liability",
          title: "Liability",
          body: <p>The service is provided as is during early access. To the extent the law allows, we are not liable for indirect or consequential losses.</p>,
        },
        {
          id: "contact",
          title: "Contact",
          body: <p>Questions about these terms? Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>,
        },
      ]}
    />
  );
}
