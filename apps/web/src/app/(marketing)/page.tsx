import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { CapabilitiesGrid } from "@/features/marketing/components/capabilities-grid";
import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { CustomizeSection } from "@/features/marketing/components/customize-section";
import { Faq } from "@/features/marketing/components/faq";
import { FeatureRows } from "@/features/marketing/components/feature-rows";
import { GlobeSection } from "@/features/marketing/components/globe-section";
import { Hero } from "@/features/marketing/components/hero";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { Manifesto } from "@/features/marketing/components/manifesto";
import { PricingCards } from "@/features/marketing/components/pricing-cards";
import { PrivacySection } from "@/features/marketing/components/privacy-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <HowItWorks />
      <FeatureRows />
      <CapabilitiesGrid />
      <CustomizeSection />
      <GlobeSection />
      <PrivacySection />

      <section className="py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Pricing"
              title="Free while we build it together."
              description="The full editor and agent are free during early access. Pro and Team open at launch."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <PricingCards className="mt-14" />
          </Reveal>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="FAQ"
              title="Questions, answered."
              description="Can't find what you're looking for? Write to us, a person will reply."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <Faq />
          </Reveal>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
