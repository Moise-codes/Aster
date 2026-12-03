import { Reveal } from "@/components/effects/reveal";
import { Container, SectionHeading } from "@/components/ui/section";
import { AgentSection } from "@/features/marketing/components/agent-section";
import { ClosingCta } from "@/features/marketing/components/closing-cta";
import { CustomizeSection } from "@/features/marketing/components/customize-section";
import { Faq } from "@/features/marketing/components/faq";
import { FeatureBento } from "@/features/marketing/components/feature-bento";
import { GlobeSection } from "@/features/marketing/components/globe-section";
import { Hero } from "@/features/marketing/components/hero";
import { PricingCards } from "@/features/marketing/components/pricing-cards";
import { StackMarquee } from "@/features/marketing/components/stack-marquee";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StackMarquee />
      <AgentSection />
      <FeatureBento />
      <CustomizeSection />
      <GlobeSection />

      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Pricing"
              title="Start free. Upgrade when it earns it."
              description="Simple plans for individuals and teams. Every plan includes the full editor."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <PricingCards className="mt-14" />
          </Reveal>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="FAQ"
              title="Questions, answered."
              description="Can't find what you're looking for? Write to us — a person will reply."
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
