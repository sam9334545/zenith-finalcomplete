"use client";

/**
 * features/globe/CesiumGlobe.tsx — Zenith V2.0
 *
 * Main Cesium 3D globe component.
 * V2.0: Globe always fills 100% viewport. Panel floats over it.
 * Exposes orbit controls through GlobeContext.
 */

import React, {
  useState,
  useEffect,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Viewer } from "cesium";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useCesium } from "@/hooks/useCesium";
import {
  GlobeLayerManager,
} from "./GlobeLayerManager";
import { useGlobe } from "./GlobeProvider";

/* ─── Props ──────────────────────────────────────────────────────────────── */
 
interface CesiumGlobeProps {
  children?:      React.ReactNode;
  onReady?:       (viewer: Viewer) => void;
  className?:     string;
}
 
/* ─── Component ──────────────────────────────────────────────────────────── */
 
export function CesiumGlobe({
  children,
  onReady,
  className = "",
}: CesiumGlobeProps) {
  const {
    containerRef, viewer, status, error, setQuality, startOrbit, layers, handleLayerChange
  } = useGlobe();
 
  /* Notify parent when ready */
  useEffect(() => {
    if (status === "ready" && viewer) {
      onReady?.(viewer);
    }
  }, [status, viewer, onReady]);
 
  /* Start auto-orbit once the globe is ready */
  useEffect(() => {
    if (status === "ready") {
      /* Small delay so terrain/imagery can load first */
      const t = setTimeout(() => startOrbit(), 2000);
      return () => clearTimeout(t);
    }
  }, [status, startOrbit]);
 
  /* Device quality detection */
  useEffect(() => {
    if (status !== "ready") return;
    const cores = navigator.hardwareConcurrency ?? 4;
    if (cores <= 4) setQuality("medium");
    else setQuality("high");
  }, [status, setQuality]);
 
  return (
    <div className={`relative w-full h-full ${className}`}>

        {/* ── Cesium canvas ───────────────────────────────────────────── */}
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
          style={{ background: "#03040d" }}
        />

        {/* ── Subtle vignette (premium depth) ────────────────────────── */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 60%, rgba(0,0,0,0.35) 100%)",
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

        {/* ── Layer manager (vertical strip, left side) ─────────────────── */}
        <AnimatePresence>
          {status === "ready" && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10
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

        {/* ── Mobile layer bar ─────────────────────────────────────────── */}
        <AnimatePresence>
          {status === "ready" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10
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

        {/* ── Layer children (ISS, satellites, planets, constellations) ── */}
        {status === "ready" && children}
      </div>
  );
}

/* ─── Cinematic Loading Overlay ──────────────────────────────────────────── */

function GlobeLoadingOverlay() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const steps = [
    "Initializing Cesium engine",
    "Loading world terrain",
    "Calibrating star field",
    "Applying atmospheric scattering",
    "Connecting to live data streams",
  ];

  useEffect(() => {
    const stepTimer = setInterval(
      () => setStep((s) => Math.min(s + 1, steps.length - 1)),
      800
    );
    const progTimer = setInterval(
      () => setProgress((p) => Math.min(p + Math.random() * 18, 95)),
      600
    );
    return () => {
      clearInterval(stepTimer);
      clearInterval(progTimer);
    };
  }, []);

  return (
    <motion.div
      key="globe-loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: "#03040d" }}
    >
      {/* Deep starfield */}
      <div className="absolute inset-0 zenith-starfield opacity-70" />
      <div className="absolute inset-0 zenith-starfield-deep opacity-40" />

      {/* Nebula */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 40% at 50% 20%, rgba(59,130,246,0.06) 0%, transparent 60%), " +
            "radial-gradient(ellipse 60% 50% at 20% 80%, rgba(109,40,217,0.05) 0%, transparent 55%)",
        }}
      />

      {/* Orbital rig */}
      <div className="relative flex items-center justify-center mb-10">
        {/* Outer ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute"
          style={{ width: 160, height: 160 }}
        >
          <svg viewBox="0 0 160 160" className="w-full h-full" fill="none">
            <circle
              cx="80" cy="80" r="76"
              stroke="rgba(59,130,246,0.2)"
              strokeWidth="1"
              strokeDasharray="6 4"
            />
            <circle cx="80" cy="4" r="3" fill="#3b82f6" opacity="0.8" />
          </svg>
        </motion.div>

        {/* Inner ring (counter-rotate) */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute"
          style={{ width: 100, height: 100 }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
            <circle
              cx="50" cy="50" r="46"
              stroke="rgba(6,182,212,0.3)"
              strokeWidth="1"
            />
            <circle cx="50" cy="4" r="2.5" fill="#06b6d4" opacity="0.9" />
          </svg>
        </motion.div>

        {/* Earth globe */}
        <div
          className="relative z-10 rounded-full"
          style={{
            width: 56, height: 56,
            background: "radial-gradient(circle at 35% 30%, #1d4ed8 0%, #1e3a8a 45%, #0f172a 100%)",
            boxShadow: "0 0 40px rgba(59,130,246,0.4), 0 0 80px rgba(59,130,246,0.15), inset -8px -6px 20px rgba(0,0,0,0.6)",
          }}
        >
          {/* Atmosphere rim */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow: "0 0 0 3px rgba(96,165,250,0.25), 0 0 0 6px rgba(59,130,246,0.1)",
            }}
          />
        </div>
      </div>

      {/* Wordmark */}
      <h1
        className="font-display font-black tracking-[0.3em] uppercase text-stardust-100 mb-1"
        style={{
          fontSize: "1.8rem",
          textShadow: "0 0 30px rgba(59,130,246,0.7), 0 0 60px rgba(59,130,246,0.3)",
        }}
      >
        ZENITH
      </h1>
      <p className="text-[10px] text-stardust-600 tracking-[0.4em] uppercase mb-8 font-mono">
        The Celestial Eye
      </p>

      {/* Progress bar */}
      <div className="w-64 mb-3">
        <div
          className="h-px w-full rounded-full overflow-hidden"
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{
              background: "linear-gradient(90deg, #3b82f6, #06b6d4)",
              boxShadow: "0 0 8px rgba(59,130,246,0.8)",
            }}
          />
        </div>
      </div>

      {/* Step text */}
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="text-xs font-mono text-stardust-500"
        >
          {steps[step]}…
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Error Overlay ──────────────────────────────────────────────────────── */

interface GlobeErrorOverlayProps {
  message: string | null;
}

function GlobeErrorOverlay({ message }: GlobeErrorOverlayProps) {
  return (
    <motion.div
      key="globe-error"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: "#03040d" }}
    >
      <div className="flex flex-col items-center gap-5 max-w-sm text-center px-6">
        <div
          className="h-14 w-14 rounded-full flex items-center justify-center"
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            boxShadow: "0 0 24px rgba(239,68,68,0.2)",
          }}
        >
          <AlertCircle className="h-7 w-7 text-flare-400" />
        </div>

        <div>
          <h2 className="text-base font-semibold text-stardust-100 mb-2 font-display">
            Observatory Offline
          </h2>
          <p className="text-xs text-stardust-500 leading-relaxed font-mono">
            {message ?? "An unexpected error occurred while initialising the Cesium viewer."}
          </p>
          {!process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN && (
            <p className="text-xs text-corona-400 mt-3">
              Missing{" "}
              <code className="font-mono text-[11px] bg-white/5 px-1.5 py-0.5 rounded">
                NEXT_PUBLIC_CESIUM_ION_TOKEN
              </code>
            </p>
          )}
        </div>

        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium
                     transition-all duration-200"
          style={{
            background: "rgba(59,130,246,0.1)",
            border: "1px solid rgba(59,130,246,0.3)",
            color: "#93c5fd",
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    </motion.div>
  );
}
