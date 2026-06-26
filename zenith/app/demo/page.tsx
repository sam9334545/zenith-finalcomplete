"use client";

import { Suspense, useState } from "react";
import type { Metadata } from "next";
import { motion } from "framer-motion";
import { CesiumGlobe } from "@/features/globe/CesiumGlobe";
import { CesiumGlobeProvider } from "@/features/globe/GlobeProvider";
import { IssLayer } from "@/features/globe/IssLayer";
import { SatelliteLayer } from "@/features/globe/SatelliteLayer";
import { PlanetLayer } from "@/features/globe/PlanetLayer";
import { ConstellationLayer } from "@/features/globe/ConstellationLayer";
import { OrbitPathLayer } from "@/features/globe/OrbitPathLayer";
import { ZenithScoreCard } from "@/features/zenith-score/ZenithScoreCard";
import { SatelliteExplorer } from "@/components/astronomy/SatelliteExplorer";
import { PlanetExplorer } from "@/components/astronomy/PlanetExplorer";
import { EventFeed } from "@/components/astronomy/EventFeed";
import { GlobeLoadingFallback } from "@/components/common/GlobeLoadingFallback";
import { MapPin, Activity, Satellite, Globe2, CalendarClock, Radio, Stars } from "lucide-react";

/* ─── Demo Locations ─────────────────────────────────────────────────────── */

const DEMO_LOCATIONS = [
  {
    name: "Jamshedpur",
    country: "IN",
    lat: 22.8067,
    lng: 86.2029,
    description: "Steel City, India — Home location of Team Zenith",
  },
  {
    name: "New York City",
    country: "US",
    lat: 40.7128,
    lng: -74.006,
    description: "The City That Never Sleeps — Experience urban astronomy",
  },
  {
    name: "Tokyo",
    country: "JP",
    lat: 35.6762,
    lng: 139.6503,
    description: "Neon Megacity — Where East meets the cosmos",
  },
];

type PanelTab = "score" | "iss" | "satellites" | "planets" | "events";

const TABS = [
  { key: "score" as PanelTab, label: "Score", icon: <Activity className="h-3.5 w-3.5" /> },
  { key: "iss" as PanelTab, label: "ISS", icon: <Radio className="h-3.5 w-3.5" /> },
  { key: "satellites" as PanelTab, label: "Sats", icon: <Satellite className="h-3.5 w-3.5" /> },
  { key: "planets" as PanelTab, label: "Planets", icon: <Globe2 className="h-3.5 w-3.5" /> },
  { key: "events" as PanelTab, label: "Events", icon: <CalendarClock className="h-3.5 w-3.5" /> },
];

/* ─── Demo Page ──────────────────────────────────────────────────────────── */

export default function DemoPage() {
  const [selectedLocation, setSelectedLocation] = useState<(typeof DEMO_LOCATIONS)[number]>(DEMO_LOCATIONS[0]!);
  const [activeTab, setActiveTab] = useState<PanelTab>("score");
  const [followIss, setFollowIss] = useState(false);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-void-950">
      {/* ── Demo Banner ─────────────────────────────────────────────────── */}
      <div className="relative z-50 flex-shrink-0 flex items-center justify-between px-4 py-2 bg-nebula-900/80 border-b border-nebula-500/30 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Stars className="h-4 w-4 text-nebula-400 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-nebula-300">
            ZENITH — Demo Mode
          </span>
          <span className="text-xs text-stardust-500 ml-2 hidden sm:block">
            Offline, no API keys required
          </span>
        </div>
        <a
          href="/"
          className="text-xs font-medium text-stardust-400 hover:text-stardust-100 border border-white/10 rounded-lg px-3 py-1 transition-colors"
        >
          ← Live App
        </a>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* ── Globe ─────────────────────────────────────────────────────── */}
        <div className="flex-1 relative min-w-0">
          <Suspense fallback={<GlobeLoadingFallback />}>
            <CesiumGlobeProvider>
              <CesiumGlobe className="w-full h-full">
                <IssLayer followIss={followIss} />
                <SatelliteLayer />
                <PlanetLayer />
                <ConstellationLayer />
                <OrbitPathLayer />
              </CesiumGlobe>
            </CesiumGlobeProvider>
          </Suspense>

          {/* Location Picker Strip */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-overlay flex items-center gap-2 p-1 zenith-glass rounded-xl border border-white/10">
            {DEMO_LOCATIONS.map((loc) => (
              <button
                key={loc.name}
                onClick={() => setSelectedLocation(loc)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  selectedLocation.name === loc.name
                    ? "bg-nebula-500/20 text-nebula-300 border border-nebula-500/30"
                    : "text-stardust-500 hover:text-stardust-200 hover:bg-white/5"
                }`}
              >
                <MapPin className="h-3 w-3" />
                {loc.name}
              </button>
            ))}
          </div>

          {/* Location info */}
          <motion.div
            key={selectedLocation.name}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 z-overlay text-center"
          >
            <p className="text-[10px] text-stardust-500 font-mono">
              {selectedLocation.lat.toFixed(4)}°, {selectedLocation.lng.toFixed(4)}° — {selectedLocation.description}
            </p>
          </motion.div>
        </div>

        {/* ── Side Panel ────────────────────────────────────────────────── */}
        <motion.aside
          initial={{ x: 400 }}
          animate={{ x: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 200, delay: 0.3 }}
          className="w-[380px] flex-shrink-0 flex flex-col hidden md:flex"
          style={{
            background: "rgba(6, 8, 20, 0.94)",
            backdropFilter: "blur(20px)",
            borderLeft: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {/* Tab Navigation */}
          <nav className="flex flex-shrink-0 border-b border-white/6">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex flex-col items-center gap-1 pt-3 pb-2.5 text-[10px] font-medium uppercase tracking-wider border-b-2 transition-all duration-150 ${
                  activeTab === tab.key
                    ? "text-nebula-300 border-nebula-500 bg-white/4"
                    : "text-stardust-600 border-transparent hover:text-stardust-400 hover:bg-white/2"
                }`}
              >
                <span className={activeTab === tab.key ? "" : "opacity-60"}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto zenith-scrollable p-4">
            <motion.div
              key={`${activeTab}-${selectedLocation.name}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === "score" && (
                <ZenithScoreCard lat={selectedLocation.lat} lng={selectedLocation.lng} />
              )}
              {activeTab === "iss" && (
                <ISSInfoPanel
                  onFollowToggle={() => setFollowIss((v) => !v)}
                  isFollowing={followIss}
                />
              )}
              {activeTab === "satellites" && (
                <SatelliteExplorer
                  lat={selectedLocation.lat}
                  lng={selectedLocation.lng}
                  locationName={selectedLocation.name}
                />
              )}
              {activeTab === "planets" && (
                <PlanetExplorer
                  lat={selectedLocation.lat}
                  lng={selectedLocation.lng}
                  locationName={selectedLocation.name}
                />
              )}
              {activeTab === "events" && (
                <EventFeed lat={selectedLocation.lat} lng={selectedLocation.lng} />
              )}
            </motion.div>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 border-t border-white/6">
            <span className="text-[10px] font-mono text-stardust-700">
              {selectedLocation.name}, {selectedLocation.country} — Demo Mode
            </span>
            <div className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-nebula-500 animate-pulse" />
              <span className="text-[10px] text-stardust-700">Offline-capable</span>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}

/* ─── ISS Info Panel (Demo) ──────────────────────────────────────────────── */

function ISSInfoPanel({
  onFollowToggle,
  isFollowing,
}: {
  onFollowToggle: () => void;
  isFollowing: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">ISS Tracker</p>
        <h2 className="mt-2 text-xl font-semibold text-stardust-100 font-display">
          International Space Station
        </h2>
        <p className="mt-3 text-sm text-stardust-400 leading-relaxed">
          The ISS orbits Earth at approximately 418 km altitude at 27,600 km/h, completing one orbit every 92.8 minutes.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Altitude", value: "~418 km" },
          { label: "Velocity", value: "27,600 km/h" },
          { label: "Orbit Period", value: "92.8 min" },
          { label: "Inclination", value: "51.64°" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/8 bg-white/4 p-3">
            <p className="text-[10px] uppercase tracking-widest text-stardust-500">{stat.label}</p>
            <p className="mt-1.5 text-sm font-semibold font-mono text-aurora-300">{stat.value}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onFollowToggle}
        className={`w-full py-2.5 rounded-2xl text-sm font-semibold transition-all duration-150 border ${
          isFollowing
            ? "bg-aurora-500/20 text-aurora-300 border-aurora-500/30 hover:bg-aurora-500/30"
            : "bg-white/5 text-stardust-300 border-white/10 hover:bg-white/10"
        }`}
      >
        {isFollowing ? "🛰 Stop Following ISS" : "🛰 Follow ISS Camera"}
      </button>
    </div>
  );
}
