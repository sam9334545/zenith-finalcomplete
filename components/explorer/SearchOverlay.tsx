"use client";

/**
 * components/explorer/SearchOverlay.tsx
 *
 * Command-palette style global search overlay (Ctrl+K).
 * Expanded features:
 *  - Moon (Luna) and brightest named stars added to index
 *  - Dynamic live ISS coordinate extraction from active Cesium entity
 *  - Keyboard navigation with ESC close
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Satellite, Globe2, Stars, Rocket, Radio } from "lucide-react";

// ── Search corpus ──────────────────────────────────────────────────────────

interface SearchItem {
  id: string;
  name: string;
  type: "station" | "planet" | "constellation" | "satellite" | "mission" | "meteor" | "star";
  icon: string;
  color: string;
  lat: number;
  lng: number;
  height: number;
  description: string;
}

const SEARCH_CORPUS: SearchItem[] = [
  // ISS
  { id: "iss-marker",        name: "International Space Station (ISS)", type: "station",       icon: "🛸", color: "#22d3ee", lat: 0,    lng: 0,     height: 1_200_000,   description: "Live position — locks tracking on select" },
  // Natural Satellite (Moon)
  { id: "planet-moon",       name: "The Moon (Luna)",                  type: "planet",        icon: "🌙", color: "#94a3b8", lat: 10,   lng: 120,   height: 40_000_000,  description: "Earth's natural satellite • 384,400 km" },
  // Planets
  { id: "planet-mercury",    name: "Mercury",  type: "planet", icon: "⚫", color: "#9e9e9e", lat: 0,   lng: 70,   height: 60_000_000, description: "Terrestrial • 0.387 AU" },
  { id: "planet-venus",      name: "Venus",    type: "planet", icon: "🟡", color: "#e5c158", lat: 5,   lng: 100,  height: 60_000_000, description: "Terrestrial • 0.723 AU" },
  { id: "planet-mars",       name: "Mars",     type: "planet", icon: "🔴", color: "#f44336", lat: -5,  lng: 140,  height: 60_000_000, description: "Terrestrial • 1.524 AU" },
  { id: "planet-jupiter",    name: "Jupiter",  type: "planet", icon: "🟠", color: "#ffb74d", lat: 3,   lng: 180,  height: 60_000_000, description: "Gas Giant • 5.2 AU • 95 moons" },
  { id: "planet-saturn",     name: "Saturn",   type: "planet", icon: "🪐", color: "#ffe082", lat: -8,  lng: 220,  height: 60_000_000, description: "Gas Giant • 9.58 AU • 146 moons" },
  { id: "planet-uranus",     name: "Uranus",   type: "planet", icon: "🔵", color: "#7de8e8", lat: 2,   lng: 260,  height: 60_000_000, description: "Ice Giant • 19.2 AU" },
  { id: "planet-neptune",    name: "Neptune",  type: "planet", icon: "💙", color: "#5b9cf6", lat: -4,  lng: 300,  height: 60_000_000, description: "Ice Giant • 30.1 AU" },
  // Bright Stars
  { id: "star-sirius",       name: "Sirius (Alpha Canis Majoris)",     type: "star",   icon: "✦", color: "#60a5fa", lat: -16.72, lng: 101.28, height: 35_000_000, description: "Brightest star • Class A1V • Winter Triangle" },
  { id: "star-canopus",      name: "Canopus (Alpha Carinae)",          type: "star",   icon: "✦", color: "#bae6fd", lat: -52.69, lng: 95.98,  height: 35_000_000, description: "Second-brightest star • Class F0Ib" },
  { id: "star-vega",         name: "Vega (Alpha Lyrae)",               type: "star",   icon: "✦", color: "#38bdf8", lat: 38.78,  lng: 279.23, height: 35_000_000, description: "Luminosity anchor • Class A0V • Summer Triangle" },
  { id: "star-arcturus",     name: "Arcturus (Alpha Boötis)",          type: "star",   icon: "✦", color: "#f97316", lat: 19.18,  lng: 213.91, height: 35_000_000, description: "Orange Giant • Class K1.5III • 37 ly" },
  { id: "star-polaris",      name: "Polaris (Alpha Ursae Minoris)",    type: "star",   icon: "✦", color: "#fef08a", lat: 89.26,  lng: 37.95,  height: 30_000_000, description: "The North Star • Circumpolar anchor" },
  // Constellations
  { id: "constellation-label-orion",      name: "Orion",      type: "constellation", icon: "✦", color: "#c084fc", lat: 5,    lng: 85,  height: 30_000_000, description: "The Hunter • Winter sky • Betelgeuse" },
  { id: "constellation-label-ursa-major", name: "Ursa Major", type: "constellation", icon: "✦", color: "#c084fc", lat: 55,   lng: 165, height: 30_000_000, description: "The Great Bear • Big Dipper" },
  { id: "constellation-label-scorpius",   name: "Scorpius",   type: "constellation", icon: "✦", color: "#c084fc", lat: -30,  lng: 255, height: 30_000_000, description: "The Scorpion • Summer sky • Antares" },
  { id: "constellation-label-cassiopeia", name: "Cassiopeia", type: "constellation", icon: "✦", color: "#c084fc", lat: 60,   lng: 10,  height: 30_000_000, description: "The Queen • Circumpolar" },
  { id: "constellation-label-cygnus",     name: "Cygnus",     type: "constellation", icon: "✦", color: "#c084fc", lat: 42,   lng: 310, height: 30_000_000, description: "The Swan • Northern Cross" },
  { id: "constellation-label-leo",        name: "Leo",         type: "constellation", icon: "✦", color: "#c084fc", lat: 20,   lng: 165, height: 30_000_000, description: "The Lion • Spring sky • Regulus" },
  { id: "constellation-label-gemini",     name: "Gemini",      type: "constellation", icon: "✦", color: "#c084fc", lat: 22,   lng: 100, height: 30_000_000, description: "The Twins • Castor & Pollux" },
  { id: "constellation-label-perseus",    name: "Perseus",     type: "constellation", icon: "✦", color: "#c084fc", lat: 42,   lng: 45,  height: 30_000_000, description: "The Hero • Algol variable star" },
  // Deep Space Missions
  { id: "ds-voyager1",  name: "Voyager 1",   type: "mission", icon: "🚀", color: "#818cf8", lat: 35, lng: 262, height: 200_000_000, description: "Interstellar space • 22+ billion km" },
  { id: "ds-jwst",      name: "James Webb Space Telescope", type: "mission", icon: "🔭", color: "#818cf8", lat: -4,  lng: 110, height: 100_000_000, description: "L2 orbit • Infrared observatory" },
  { id: "ds-perseverance", name: "Perseverance Rover", type: "mission", icon: "🤖", color: "#f87171", lat: 18.4, lng: 77.5, height: 50_000_000, description: "Mars • Jezero Crater • Active" },
  // Meteor showers
  { id: "meteor-radiant-perseids",  name: "Perseid Meteor Shower",  type: "meteor", icon: "☄", color: "#fb923c", lat: 57, lng: 48,  height: 20_000_000, description: "Peak: Aug 11–13 • Up to 100/hr" },
  { id: "meteor-radiant-leonids",   name: "Leonid Meteor Shower",   type: "meteor", icon: "☄", color: "#fb923c", lat: 21, lng: 152, height: 20_000_000, description: "Peak: Nov 17–18 • Swift & bright" },
  { id: "meteor-radiant-geminids",  name: "Geminid Meteor Shower",  type: "meteor", icon: "☄", color: "#fb923c", lat: 32, lng: 113, height: 20_000_000, description: "Peak: Dec 13–14 • 120/hr • Best annual" },
];

const TYPE_ICON_COMPONENT: Record<string, React.ReactNode> = {
  station:       <Radio className="h-3 w-3" />,
  planet:        <Globe2 className="h-3 w-3" />,
  constellation: <Stars className="h-3 w-3" />,
  star:          <Stars className="h-3 w-3 text-yellow-300" />,
  satellite:     <Satellite className="h-3 w-3" />,
  mission:       <Rocket className="h-3 w-3" />,
  meteor:        <span className="text-[10px]">☄</span>,
};

// ── Component ──────────────────────────────────────────────────────────────

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onFlyTo: (lat: number, lng: number, height: number, id: string) => void;
  viewer?: any;
}

export function SearchOverlay({ open, onClose, onFlyTo, viewer }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = query.trim()
    ? SEARCH_CORPUS.filter(item =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.type.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : SEARCH_CORPUS.slice(0, 8); // Default: show top 8

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => { setSelectedIndex(0); }, [query]);

  const commit = useCallback((item: SearchItem) => {
    // ── Live ISS Check ──────────────────────────────────────────────────────
    if (item.id === "iss-marker" && viewer) {
      const Cesium = (window as any).Cesium;
      const entity = viewer.entities.getById("iss-marker");
      if (entity && Cesium) {
        try {
          const time = viewer.clock.currentTime;
          const pos = entity.position?.getValue(time);
          if (pos) {
            const carto = Cesium.Cartographic.fromCartesian(pos);
            if (carto) {
              const lat = Cesium.Math.toDegrees(carto.latitude);
              const lng = Cesium.Math.toDegrees(carto.longitude);
              const height = carto.height + 800000;
              // Open detailed inspect panel automatically
              viewer.selectedEntity = entity;
              onFlyTo(lat, lng, height, item.id);
              onClose();
              return;
            }
          }
        } catch {}
      }
    }

    // Auto open selectedEntity if it maps to planets/constellations
    if (viewer) {
      const entity = viewer.entities.getById(item.id);
      if (entity) {
        viewer.selectedEntity = entity;
      }
    }

    onFlyTo(item.lat, item.lng, item.height, item.id);
    onClose();
  }, [viewer, onFlyTo, onClose]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      commit(results[selectedIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement;
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[500] bg-black/60"
            style={{ backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: "spring", damping: 24, stiffness: 350 }}
            className="fixed left-1/2 top-[80px] z-[501] w-full max-w-[540px]"
            style={{ transform: "translateX(-50%)" }}
          >
            <div
              className="rounded-2xl overflow-hidden shadow-2xl"
              style={{
                background: "rgba(5,7,20,0.97)",
                backdropFilter: "blur(32px)",
                WebkitBackdropFilter: "blur(32px)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 32px 64px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04)",
              }}
            >
              {/* Input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/8">
                <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Search planets, stars, constellations, satellites…"
                  className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="text-slate-600 hover:text-slate-300">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <kbd className="text-[10px] text-slate-600 border border-slate-700 rounded px-1.5 py-0.5 font-mono">ESC</kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="py-1.5 max-h-[400px] overflow-y-auto">
                {results.length === 0 && (
                  <p className="text-[11px] text-slate-500 text-center py-8">No astronomical objects found for &ldquo;{query}&rdquo;</p>
                )}
                {results.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => commit(item)}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                    style={{
                      backgroundColor: i === selectedIndex ? "rgba(255,255,255,0.06)" : "transparent",
                    }}
                  >
                    {/* Icon */}
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm"
                      style={{ backgroundColor: `${item.color}18`, border: `1px solid ${item.color}30` }}
                    >
                      {item.icon}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-slate-100 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{item.description}</p>
                    </div>

                    {/* Type badge */}
                    <div
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-mono flex-shrink-0"
                      style={{ backgroundColor: `${item.color}15`, color: item.color }}
                    >
                      {TYPE_ICON_COMPONENT[item.type]}
                      {item.type}
                    </div>
                  </button>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-white/5">
                <span className="text-[9px] text-slate-600 font-mono">↑↓ Navigate</span>
                <span className="text-[9px] text-slate-600 font-mono">↵ Fly to</span>
                <span className="text-[9px] text-slate-600 font-mono">ESC Close</span>
                <span className="text-[9px] text-slate-600 font-mono ml-auto">{SEARCH_CORPUS.length} objects indexed</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
