import { Faq } from "./components/Faq";
import { Features } from "./components/Features";
import { FinalCall } from "./components/FinalCall";
import { GettingStarted } from "./components/GettingStarted";
import { Hero } from "./components/Hero";
import { InstallGuide } from "./components/InstallGuide";
import { LandingFooter } from "./components/LandingFooter";
import { LandingHeader } from "./components/LandingHeader";
import { Showcase } from "./components/Showcase";

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-card font-sans text-foreground">
      <LandingHeader />
      <main>
        <Hero />
        <Showcase />
        <Features />
        <GettingStarted />
        <InstallGuide />
        <Faq />
        <FinalCall />
      </main>
      <LandingFooter />
    </div>
  );
}
