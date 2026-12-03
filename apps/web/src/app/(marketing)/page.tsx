import Link from "next/link";

import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { CapabilitiesGrid } from "@/features/marketing/components/capabilities-grid";
import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { Comparison } from "@/features/marketing/components/comparison";
import { CustomizeSection } from "@/features/marketing/components/customize-section";
import { Faq } from "@/features/marketing/components/faq";
import { Hero } from "@/features/marketing/components/hero";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { KigaliSection } from "@/features/marketing/components/kigali-section";
import { Manifesto } from "@/features/marketing/components/manifesto";
import { PeopleSection } from "@/features/marketing/components/people-section";
import { PricingCards } from "@/features/marketing/components/pricing-cards";
import { PrivacySection } from "@/features/marketing/components/privacy-section";
import { StackStrip } from "@/features/marketing/components/stack-strip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StackStrip />
      <Manifesto />
      <HowItWorks />
      <PeopleSection />
      <CapabilitiesGrid />
      <Comparison />
      <CustomizeSection />
      <KigaliSection />
      <PrivacySection />

      <section className="py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              title={<>Free while we <em>build it together.</em></>}
              description="The full editor and agent are free during early access. Pro and Team open at launch."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <PricingCards className="mt-14" />
          </Reveal>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="max-w-[860px]">
          <Reveal>
            <SectionHeading
              title={<>Questions, <em>answered.</em></>}
              description={
                <>
                  Can&apos;t find what you&apos;re looking for?{" "}
                  <Link href="/contact" className="text-foreground underline underline-offset-4 hover:text-accent-text">
                    Write to us
                  </Link>
                  , a person will reply.
                </>
              }
            />
          </Reveal>
          <Reveal delay={0.1} className="mt-12">
            <Faq />
          </Reveal>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
