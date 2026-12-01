import type { Metadata } from "next";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { ContactForm } from "@/features/marketing/components/contact-form";
import { Faq } from "@/features/marketing/components/faq";
import { defaultFaqs } from "@/features/marketing/data/faqs";
import { PageHero } from "@/features/marketing/components/page-hero";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about Aster, partnerships, pricing or the desktop app? Talk to the team.",
};

const details = [
  {
    icon: MailIcon,
    label: "Email",
    value: "hello@aster.dev",
    href: "mailto:hello@aster.dev",
  },
  {
    icon: PhoneIcon,
    label: "Phone",
    value: "+1 (415) 555-0142",
    href: "tel:+14155550142",
  },
  {
    icon: MapPinIcon,
    label: "Studio",
    value: "5678 Dupont Hwy, Dover, DE 19901",
  },
  {
    icon: ClockIcon,
    label: "Response time",
    value: "Under 24 hours, weekdays",
  },
];

const ContactPage = () => {
  return (
    <div className="overflow-x-clip">
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s talk{" "}
            <span className="font-editorial text-mint">building.</span>
          </>
        }
        description="Whether you are curious about the product, need support, or have a partnership in mind, we are here. A human reads every message."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-[1.25fr_0.75fr]">
          <ContactForm />

          <div className="space-y-3">
            {details.map((detail) => {
              const content = (
                <>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary/50 text-muted-foreground">
                    <detail.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {detail.label}
                    </p>
                    <p className="mt-1 break-words text-[13px] text-foreground/80">
                      {detail.value}
                    </p>
                  </div>
                </>
              );

              return detail.href ? (
                <a
                  key={detail.label}
                  href={detail.href}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-secondary/50 p-4 transition-colors hover:border-mint/40 hover:bg-secondary/50"
                >
                  {content}
                </a>
              ) : (
                <div
                  key={detail.label}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-secondary/50 p-4"
                >
                  {content}
                </div>
              );
            })}

            <div className="rounded-2xl border border-mint/20 bg-mint/[0.04] p-5">
              <p className="text-[13px] font-medium text-mint">
                Looking for the team plan?
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-mint/70">
                Tell us the size of your team and how you build. We will set up a
                shared workspace and walk you through SSO and controls.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Quick answers
            </p>
            <h2 className="mt-4 max-w-xs font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.03em]">
              We&apos;ve got{" "}
              <span className="font-editorial text-muted-foreground">answers.</span>
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Most questions have a clear answer. If yours does not, the form is
              above.
            </p>
          </div>
          <Faq items={defaultFaqs.slice(0, 4)} />
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
