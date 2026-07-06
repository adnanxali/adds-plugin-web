import { CreativeFormats } from "@/components/marketing/creative-formats";
import { FeaturesSection } from "@/components/marketing/features-section";
import { FinalCta } from "@/components/marketing/final-cta";
import { Footer } from "@/components/marketing/footer";
import { HeroSection } from "@/components/marketing/hero-section";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Navbar } from "@/components/marketing/navbar";
import { PortalPreview } from "@/components/marketing/portal-preview";
import { PricingPreview } from "@/components/marketing/pricing-preview";
import { TrustMetrics } from "@/components/marketing/trust-metrics";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <Navbar />
      <main>
        <HeroSection />
        <TrustMetrics />
        <HowItWorks />
        <FeaturesSection />
        <CreativeFormats />
        <PortalPreview />
        <PricingPreview />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
