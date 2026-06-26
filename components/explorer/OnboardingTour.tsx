"use client";

/**
 * components/explorer/OnboardingTour.tsx
 *
 * First-visit 3-step guided spotlight tour.
 * Shown only once (gated by localStorage key "zenith:tour-seen").
 * Steps:
 *   1. Globe — drag to explore in 3D
 *   2. Mode tabs — switch between 10 live views
 *   3. Search — find 500+ celestial objects (Ctrl+K)
 *
 * Uses a semi-transparent overlay with a "spotlight" cutout via
 * CSS clip-path / box-shadow technique.
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe2, LayoutGrid, Search, X, ChevronRight, Telescope } from "lucide-react";

/* ─── Tour steps ──────────────────────────────────────────────────────────── */

interface TourStep {
  id: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  shortcut?: string;
  spotlightPos: "center" | "top-center" | "bottom-center";
}

const STEPS: TourStep[] = [
  {
    id: "globe",
    icon: <Globe2 className="h-6 w-6 text-blue-400" />,
    title: "Your Personal Observatory",
    body: "Drag to rotate the 3D Earth. Scroll to zoom. All live data is rendered directly on the globe in real-time.",
    spotlightPos: "center",
  },
  {
    id: "modes",
    icon: <LayoutGrid className="h-6 w-6 text-nebula-400" />,
    title: "10 Live Exploration Modes",
    body: "Switch between ISS tracking, satellites, planets, constellations, asteroid watch, aurora forecasting, and more — from the tab bar above.",
    shortcut: "Press 1–9",
    spotlightPos: "top-center",
  },
  {
    id: "search",
    icon: <Search className="h-6 w-6 text-purple-400" />,
    title: "Search 500+ Celestial Objects",
    body: "Find any star, planet, satellite, or spacecraft instantly. The globe flies to your result.",
    shortcut: "⌘K or Ctrl+K",
    spotlightPos: "top-center",
  },
];

const TOUR_KEY = "zenith:tour-seen";

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface OnboardingTourProps {
  /** If true, forces the tour to show regardless of localStorage */
  forceShow?: boolean;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function OnboardingTour({ forceShow = false }: OnboardingTourProps) {
  const [visible, setVisible] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    // Only run client-side
    if (typeof window === "undefined") return;
    if (forceShow) {
      setVisible(true);
      return;
    }
    const seen = localStorage.getItem(TOUR_KEY);
    if (!seen) {
      // Small delay so the globe has time to load before we show the tour
      const t = setTimeout(() => setVisible(true), 2200);
      return () => clearTimeout(t);
    }
  }, [forceShow]);

  const dismiss = () => {
    setVisible(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(TOUR_KEY, "1");
    }
  };

  const next = () => {
    if (stepIdx < STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      dismiss();
    }
  };

  const step = STEPS[stepIdx];
  if (!step) return null;
  const isLast = stepIdx === STEPS.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Dark overlay */}
          <motion.div
            key="tour-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] pointer-events-none"
            style={{ background: "rgba(0,0,10,0.72)" }}
          />

          {/* Tour card */}
          <motion.div
            key={`tour-card-${step.id}`}
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed z-[210] pointer-events-auto"
            style={{
              // Position: center of screen, slightly above center
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(420px, calc(100vw - 32px))",
            }}
          >
            <div
              className="rounded-2xl p-6 flex flex-col gap-4"
              style={{
                background: "rgba(8,10,28,0.96)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
              }}
            >
              {/* Close button */}
              <button
                onClick={dismiss}
                className="absolute top-4 right-4 p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-colors"
                aria-label="Skip tour"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Step indicator */}
              <div className="flex items-center gap-1.5">
                {STEPS.map((s, i) => (
                  <div
                    key={s.id}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i === stepIdx
                        ? "w-6 bg-nebula-400"
                        : i < stepIdx
                        ? "w-3 bg-nebula-700"
                        : "w-3 bg-white/15"
                    }`}
                  />
                ))}
                <span className="ml-auto text-[10px] text-slate-600 font-mono">
                  {stepIdx + 1}/{STEPS.length}
                </span>
              </div>

              {/* Icon */}
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 border border-white/8">
                {step.icon}
              </div>

              {/* Content */}
              <div>
                <h3 className="text-base font-bold text-white mb-1.5">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.body}</p>
                {step.shortcut && (
                  <div className="mt-3 flex items-center gap-2">
                    <kbd className="px-2 py-1 rounded-md bg-white/8 border border-white/10 text-[11px] font-mono text-slate-300">
                      {step.shortcut}
                    </kbd>
                    <span className="text-[11px] text-slate-600">to activate</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={dismiss}
                  className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
                >
                  Skip tour
                </button>
                <button
                  onClick={next}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold
                             text-white bg-nebula-600 hover:bg-nebula-500 transition-colors"
                >
                  {isLast ? "Start Exploring" : "Next"}
                  {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
                  {isLast && <Telescope className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
