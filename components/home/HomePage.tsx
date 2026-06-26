"use client";

import { useState, useCallback } from "react";
import { NavbarHome } from "./NavbarHome";
import { HeroSection } from "./HeroSection";
import { FeatureCards } from "./FeatureCards";
import { LiveExplorerShowcase } from "./LiveExplorerShowcase";
import { SolarSystemShowcase } from "./SolarSystemShowcase";
import { AsteroidAlertSection } from "./AsteroidAlertSection";
import { SpaceWeatherSection } from "./SpaceWeatherSection";
import { NightSkySection } from "./NightSkySection";
import { ObservationPlannerSection } from "./ObservationPlannerSection";
import { CosmicStorySection } from "./CosmicStorySection";
import { DeepSpaceSection } from "./DeepSpaceSection";
import { ZenithScoreSection } from "./ZenithScoreSection";
import { StatisticsBand } from "./StatisticsBand";
import { CTASection } from "./CTASection";
import { Footer } from "./Footer";
import { LabPanel, LabModuleType } from "../common/LabPanel";

// Map feature card IDs to LabPanel module types
const CARD_TO_MODULE: Record<string, LabModuleType> = {
  iss: "iss",
  satellites: "satellites",
  planets: "planets",
  constellations: "constellations",
  score: "score",
  deepspace: "deepspace",
  meteors: "meteors",
  asteroids: "asteroids",
  spaceweather: "spaceweather",
  nightsky: "nightsky",
  planner: "planner",
  cosmicstory: "cosmicstory",
};

export function HomePage() {
  const [labModule, setLabModule] = useState<LabModuleType | null>(null);
  const [labOpen, setLabOpen] = useState(false);

  const handleCardClick = useCallback((id: string) => {
    const labMod = CARD_TO_MODULE[id];
    if (labMod) {
      setLabModule(labMod);
      setLabOpen(true);
    }
  }, []);

  const handleClosePanel = useCallback(() => {
    setLabOpen(false);
  }, []);

  return (
    <main className="min-h-screen bg-[#020617] relative">
      {/* Navigation */}
      <NavbarHome />

      {/* SECTION 1: Hero — Earth Globe + ISS Telemetry */}
      <HeroSection />

      {/* SECTION 2: Feature Cards — Explore the Universe */}
      <FeatureCards onCardClick={handleCardClick} />

      {/* SECTION 3: Living Digital Twin — Cesium Globe */}
      <LiveExplorerShowcase />

      {/* SECTION 4: Solar System Explorer */}
      <SolarSystemShowcase />

      {/* SECTION 5: Asteroid Alert Center */}
      <AsteroidAlertSection />

      {/* SECTION 6: Space Weather Center */}
      <SpaceWeatherSection />

      {/* SECTION 7: Night Sky Forecast */}
      <NightSkySection />

      {/* SECTION 8: Observation Planner */}
      <ObservationPlannerSection />

      {/* SECTION 9: Cosmic Story Lab */}
      <CosmicStorySection />

      {/* SECTION 10: Deep Space Explorer */}
      <DeepSpaceSection />

      {/* SECTION 11: Zenith Score Lab */}
      <ZenithScoreSection />

      {/* Statistics Band */}
      <StatisticsBand />

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <Footer />

      {/* Floating Lab Panel Overlay */}
      {labModule && (
        <LabPanel
          module={labModule}
          isOpen={labOpen}
          onClose={handleClosePanel}
        />
      )}
    </main>
  );
}
