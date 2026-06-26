"use client";

/**
 * contexts/SimulationClockContext.tsx
 *
 * THE single source of truth for simulation time in Zenith.
 *
 * Architecture:
 *  - AppShell calls setViewer(viewer) once Cesium is ready.
 *  - An onTick listener on viewer.clock updates simulatedMs ~1/s.
 *  - All UTC displays and orbital calculations read from this context
 *    instead of calling Date.now() directly.
 *  - When no viewer is ready yet, falls back to Date.now() (1x real time).
 *
 * Key values exposed:
 *  simulatedMs   – Current simulation time in ms since Unix epoch.
 *                  Use wherever you previously wrote Date.now().
 *  multiplier    – Current clock multiplier (1, 10, 100, 1000, 10000).
 *  isPlaying     – Whether the simulation is running.
 *  setViewer     – Call once when viewer is ready.
 *  setMultiplier – Sets clock.multiplier and keeps local state in sync.
 *  togglePlay    – Toggles shouldAnimate on the Cesium clock.
 *  resetToNow    – Resets clock to real-world UTC, multiplier → 1.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export interface SimulationClockState {
  /** Simulated time in milliseconds since Unix epoch (use instead of Date.now()) */
  simulatedMs: number;
  /** Current clock multiplier */
  multiplier: number;
  /** Whether the simulation clock is running */
  isPlaying: boolean;
  /** Register the Cesium viewer so the clock can sync */
  setViewer: (viewer: any | null) => void;
  /** Set the simulation speed — also updates viewer.clock.multiplier */
  setMultiplier: (mult: number) => void;
  /** Toggle play/pause */
  togglePlay: () => void;
  /** Reset simulation clock to real-world UTC at 1x speed */
  resetToNow: () => void;
}

/* ─── Context ────────────────────────────────────────────────────────────── */

const SimulationClockContext = createContext<SimulationClockState>({
  simulatedMs: Date.now(),
  multiplier: 1,
  isPlaying: true,
  setViewer: () => {},
  setMultiplier: () => {},
  togglePlay: () => {},
  resetToNow: () => {},
});

/* ─── Provider ───────────────────────────────────────────────────────────── */

export function SimulationClockProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewerRef = useRef<any>(null);
  const unregisterRef = useRef<(() => void) | null>(null);

  // Initialise to 0 so the server-rendered HTML is deterministic.
  // A useEffect below immediately sets this to Date.now() on the client.
  const [simulatedMs, setSimulatedMs] = useState<number>(0);
  const [multiplier, setMultiplierState] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  /* Attach / detach listener when viewer changes */
  const attachListener = useCallback((viewer: any) => {
    // Tear down previous listener
    if (unregisterRef.current) {
      try { unregisterRef.current(); } catch {}
      unregisterRef.current = null;
    }

    if (!viewer) return;

    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    /* Sync initial state */
    const clock = viewer.clock;
    setMultiplierState(clock.multiplier ?? 1);
    setIsPlaying(clock.shouldAnimate ?? true);

    let lastRealSecond = -1;

    /* Subscribe to every Cesium tick (~60fps) — only trigger React re-renders once per real-world second */
    const handler = clock.onTick.addEventListener((c: any) => {
      try {
        const jsDate: Date = Cesium.JulianDate.toDate(c.currentTime);
        const ms = jsDate.getTime();
        const realSec = Math.floor(Date.now() / 1000);
        if (realSec !== lastRealSecond) {
          lastRealSecond = realSec;
          setSimulatedMs(ms);
        }
      } catch {}
    });

    unregisterRef.current = () => {
      try { handler(); } catch {}
    };
  }, []);

  const setViewer = useCallback(
    (viewer: any | null) => {
      viewerRef.current = viewer;
      attachListener(viewer);
    },
    [attachListener]
  );

  const setMultiplier = useCallback((mult: number) => {
    setMultiplierState(mult);
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.clock.multiplier = mult;
    if (!viewer.clock.shouldAnimate) {
      viewer.clock.shouldAnimate = true;
      setIsPlaying(true);
    }
  }, []);

  const togglePlay = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const next = !viewer.clock.shouldAnimate;
    viewer.clock.shouldAnimate = next;
    setIsPlaying(next);
  }, []);

  const resetToNow = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    viewer.clock.currentTime = Cesium.JulianDate.fromDate(new Date());
    viewer.clock.multiplier = 1;
    viewer.clock.shouldAnimate = true;

    setMultiplierState(1);
    setIsPlaying(true);
    setSimulatedMs(Date.now());
  }, []);

  /* Seed the clock to real wall-clock time on first client render.
   * This must run in useEffect (never during SSR) to prevent hydration
   * mismatches between the server timestamp and the client timestamp. */
  useEffect(() => {
    setSimulatedMs(Date.now());
  }, []);

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      if (unregisterRef.current) {
        try { unregisterRef.current(); } catch {}
      }
    };
  }, []);

  return (
    <SimulationClockContext.Provider
      value={{
        simulatedMs,
        multiplier,
        isPlaying,
        setViewer,
        setMultiplier,
        togglePlay,
        resetToNow,
      }}
    >
      {children}
    </SimulationClockContext.Provider>
  );
}

/* ─── Hook ───────────────────────────────────────────────────────────────── */

export function useSimulationClock(): SimulationClockState {
  return useContext(SimulationClockContext);
}

/**
 * Convenience hook: returns a Date object for the current simulation time.
 * Drop-in replacement for `new Date()` in any component.
 */
export function useSimulatedDate(): Date {
  const { simulatedMs } = useSimulationClock();
  return new Date(simulatedMs);
}
