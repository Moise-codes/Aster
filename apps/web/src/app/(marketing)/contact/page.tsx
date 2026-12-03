import { MailIcon, MapPinIcon, MessagesSquareIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Reveal } from "@/components/effects/reveal";
import { Container } from "@/components/ui/section";
import { ContactForm } from "@/features/marketing/components/contact-form";
import { PageHero } from "@/features/marketing/components/page-hero";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions, feedback, team plans or press, a person reads every message.",
};

const channels = [
  { icon: MailIcon, title: "Email", body: site.email, href: `mailto:${site.email}` },
  { icon: MapPinIcon, title: "Studio", body: site.origin },
  { icon: MessagesSquareIcon, title: "Response time", body: "Usually within two working days" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Talk to <em>a person.</em></>} description="Questions, feedback, team plans or press. Every message is read by someone on the team." />
      <Container className="grid max-w-[1040px] gap-6 pb-28 lg:grid-cols-[1fr_320px]">
        <Reveal className="rounded-3xl border border-border bg-surface p-6 sm:p-10">
          <Suspense>
            <ContactForm />
          </Suspense>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-3">
          {channels.map((c) => {
            const content = (
              <>
                <c.icon className="size-5 text-accent-text" />
                <span className="mt-3 text-sm text-subtle">{c.title}</span>
                <span className="text-[15px] text-foreground">{c.body}</span>
              </>
            );
            return c.href ? (
              <a key={c.title} href={c.href} className="flex flex-col rounded-3xl border border-border bg-surface/60 p-6 transition-colors hover:border-accent-line">
                {content}
              </a>
            ) : (
              <div key={c.title} className="flex flex-col rounded-3xl border border-border bg-surface/60 p-6">
                {content}
              </div>
            );
          })}
        </Reveal>
      </Container>
    </>
  );
}
