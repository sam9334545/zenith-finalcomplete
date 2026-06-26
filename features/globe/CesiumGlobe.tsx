"use client";

/**
 * features/globe/CesiumGlobe.tsx
 *
 * Main Cesium 3D globe component.
 * - Owns the Cesium.Viewer instance via useCesium
 * - Renders the globe canvas + loading / error states
 * - Wires the GlobeLayerManager
 * - Exposes viewer context for child layer components
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Viewer } from "cesium";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useCesium, type CesiumStatus } from "@/hooks/useCesium";
import {
  GlobeLayerManager,
  DEFAULT_LAYER_STATE,
  type LayerKey,
  type LayerState,
} from "./GlobeLayerManager";
import { ThreeGlobeFallback } from "./ThreeGlobeFallback";
import { MeteorLayer } from "./MeteorLayer";
import { AsteroidLayer } from "./AsteroidLayer";
import { AuroraLayer } from "./AuroraLayer";
import { DeepSpaceLayer } from "./DeepSpaceLayer";

/* ─── Globe Context ──────────────────────────────────────────────────────── */

interface GlobeContextValue {
  viewer:   Viewer | null;
  status:   CesiumStatus;
  layers:   LayerState;
  flyTo:    (lat: number, lng: number, height?: number) => void;
  requestRender: () => void;
}

const GlobeContext = createContext<GlobeContextValue | null>(null);

export function useGlobe(): GlobeContextValue {
  const ctx = useContext(GlobeContext);
  if (!ctx) throw new Error("useGlobe must be used inside <CesiumGlobe>");
  return ctx;
}

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface CesiumGlobeProps {
  /** Rendered as Cesium children (ISS, satellite, planet layers) */
  children?: React.ReactNode;
  /** Called when viewer is ready */
  onReady?: (viewer: Viewer) => void;
  /** Initial layer visibility overrides */
  initialLayers?: Partial<LayerState>;
  layers?: LayerState;
  onChangeLayers?: (layers: LayerState) => void;
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function CesiumGlobe({
  children,
  onReady,
  initialLayers,
  layers: externalLayers,
  onChangeLayers,
  className = "",
}: CesiumGlobeProps) {
  const { containerRef, viewer, status, error, requestRender, flyTo, setQuality } =
    useCesium();

  const [internalLayers, setInternalLayers] = useState<LayerState>({
    ...DEFAULT_LAYER_STATE,
    ...initialLayers,
  });

  const layers = externalLayers ?? internalLayers;

  /* Notify parent when viewer is ready */
  useEffect(() => {
    if (status === "ready" && viewer) {
      onReady?.(viewer);
    }
  }, [status, viewer, onReady]);

  /* Detect low-end device and drop to medium quality */
  useEffect(() => {
    if (status !== "ready") return;
    const hardwareConcurrency = navigator.hardwareConcurrency ?? 4;
    if (hardwareConcurrency <= 4) {
      setQuality("medium");
    }
  }, [status, setQuality]);

  const handleLayerChange = useCallback((key: LayerKey, value: boolean) => {
    if (onChangeLayers) {
      onChangeLayers({ ...layers, [key]: value });
    } else {
      setInternalLayers((prev) => ({ ...prev, [key]: value }));
    }
  }, [layers, onChangeLayers]);

  return (
    <GlobeContext.Provider
      value={{ viewer, status, layers, flyTo, requestRender }}
    >
      <div className={`relative w-full h-full ${className}`}>
        {/* ── Three.js globe fallback (renders behind or over Cesium) ── */}
        <ThreeGlobeFallback
          opacity={status === "ready" ? 0 : 1}
          className={status === "ready" ? "pointer-events-none" : "pointer-events-auto z-10"}
        />

        {/* ── Cesium canvas container ─────────────────────────────────── */}
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
          style={{ background: "#04050d" }}
        />

        {/* ── Nebula background glow (visible behind globe on dark areas) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(109,40,217,0.08) 0%, transparent 60%)",
          }}
        />

        {/* ── Loading overlay ─────────────────────────────────────────── */}
        <AnimatePresence>
          {(status === "idle" || status === "initializing") && (
            <GlobeLoadingOverlay />
          )}
        </AnimatePresence>

        {/* ── Error overlay ────────────────────────────────────────────── */}
        <AnimatePresence>
          {status === "error" && <GlobeErrorOverlay message={error} />}
        </AnimatePresence>

        {/* ── Layer manager (top-left, vertical strip) ─────────────────── */}
        <AnimatePresence>
          {status === "ready" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ delay: 0.4, duration: 0.3 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-overlay
                         hidden md:block pointer-events-auto"
            >
              <GlobeLayerManager
                viewer={viewer}
                layers={layers}
                onChange={handleLayerChange}
                orientation="vertical"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Mobile layer bar (horizontal, bottom) ────────────────────── */}
        <AnimatePresence>
          {status === "ready" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.4, duration: 0.3 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-overlay
                         block md:hidden pointer-events-auto"
            >
              <GlobeLayerManager
                viewer={viewer}
                layers={layers}
                onChange={handleLayerChange}
                orientation="horizontal"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Ready: render layer children ─────────────────────────────── */}
        {status === "ready" && (
          <>
            {children}
            <MeteorLayer />
            <AsteroidLayer />
            <AuroraLayer />
            <DeepSpaceLayer />
          </>
        )}
      </div>
    </GlobeContext.Provider>
  );
}

/* ─── Loading Overlay ────────────────────────────────────────────────────── */

function GlobeLoadingOverlay() {
  const [dots, setDots] = useState(0);
  const [step, setStep] = useState(0);

  const steps = [
    "Initialising Cesium engine",
    "Loading terrain data",
    "Calibrating star field",
    "Connecting to globe",
  ];

  useEffect(() => {
    const dotTimer = setInterval(() => setDots((d) => (d + 1) % 4), 400);
    const stepTimer = setInterval(
      () => setStep((s) => Math.min(s + 1, steps.length - 1)),
      900
    );
    return () => {
      clearInterval(dotTimer);
      clearInterval(stepTimer);
    };
  }, []);

  return (
    <motion.div
      key="globe-loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 flex flex-col items-center justify-center
                 bg-void-950 zenith-starfield z-overlay"
    >
      {/* Animated orbit rings */}
      <div className="relative flex items-center justify-center mb-8">
        {/* Outer ring */}
        <div
          className="absolute h-32 w-32 rounded-full border border-nebula-800/50 animate-spin"
          style={{ animationDuration: "8s" }}
        />
        {/* Middle ring */}
        <div
          className="absolute h-20 w-20 rounded-full border border-pulsar-800/50 animate-spin"
          style={{ animationDuration: "5s", animationDirection: "reverse" }}
        />

        {/* Globe icon */}
        <div className="relative h-12 w-12 rounded-full bg-nebula-900/40 border border-nebula-700/50
                        flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-nebula-400 fill-current">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
          </svg>
        </div>

        {/* Satellite dots orbiting */}
        {[0, 120, 240].map((deg, i) => (
          <div
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full bg-pulsar-400"
            style={{
              transform: `rotate(${deg}deg) translateX(40px)`,
              animation: `orbit ${4 + i}s linear infinite`,
              "--orbit-r": "40px",
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Zenith wordmark */}
      <h1
        className="text-2xl font-display font-bold tracking-[0.2em] uppercase
                   text-stardust-100 mb-1 text-glow-nebula"
      >
        ZENITH
      </h1>
      <p className="text-xs text-stardust-500 tracking-widest uppercase mb-6">
        Real-time Sky Intelligence
      </p>

      {/* Loading step text */}
      <div className="flex items-center gap-2 text-xs text-stardust-500 font-mono">
        <span className="h-1 w-1 rounded-full bg-pulsar-400 animate-pulse" />
        <AnimatePresence mode="wait">
          <motion.span
            key={step}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {steps[step]}
            {".".repeat(dots)}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ─── Error Overlay ──────────────────────────────────────────────────────── */

interface GlobeErrorOverlayProps {
  message: string | null;
}

function GlobeErrorOverlay({ message }: GlobeErrorOverlayProps) {
  const reload = () => window.location.reload();

  return (
    <motion.div
      key="globe-error"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center
                 bg-void-950 z-overlay"
    >
      <div className="flex flex-col items-center gap-4 max-w-sm text-center px-6">
        <div className="h-12 w-12 rounded-full bg-flare-900/40 border border-flare-800/50
                        flex items-center justify-center">
          <AlertCircle className="h-6 w-6 text-flare-400" />
        </div>

        <div>
          <h2 className="text-base font-semibold text-stardust-100 mb-1">
            Globe failed to load
          </h2>
          <p className="text-xs text-stardust-500 leading-relaxed">
            {message ?? "An unexpected error occurred while initialising the Cesium viewer."}
          </p>
          {!process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN && (
            <p className="text-xs text-corona-400 mt-2">
              Missing <code className="font-mono text-[11px] bg-white/5 px-1 rounded">
                NEXT_PUBLIC_CESIUM_ION_TOKEN
              </code> — check your <code className="font-mono text-[11px]">.env.local</code>
            </p>
          )}
        </div>

        <button
          onClick={reload}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                     bg-nebula-900/50 border border-nebula-700/50 text-nebula-300
                     hover:bg-nebula-800/50 hover:text-nebula-200 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    </motion.div>
  );
}
