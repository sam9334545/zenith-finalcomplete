"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import type { Viewer, Scene } from "cesium";
import { useCesium, type CesiumStatus } from "@/hooks/useCesium";
import { DEFAULT_LAYER_STATE, type LayerKey, type LayerState } from "./GlobeLayerManager";

interface GlobeContextValue {
  viewer: Viewer | null;
  scene: Scene | null;
  viewerReady: boolean;
  status: CesiumStatus;
  layers: LayerState;
  flyTo: (lat: number, lng: number, height?: number) => void;
  requestRender: () => void;
  startOrbit: () => void;
  stopOrbit: () => void;
  isOrbiting: boolean;
  handleLayerChange: (key: LayerKey, value: boolean) => void;
  containerRef: (el: HTMLDivElement | null) => void;
  error: string | null;
  setQuality: (quality: any) => void;
}

const GlobeContext = createContext<GlobeContextValue | null>(null);

export function useGlobe(): GlobeContextValue {
  const ctx = useContext(GlobeContext);
  if (!ctx) throw new Error("useGlobe must be used inside <CesiumGlobeProvider>");
  return ctx;
}

interface CesiumGlobeProviderProps {
  children: ReactNode;
  initialLayers?: Partial<LayerState>;
}

export function CesiumGlobeProvider({ children, initialLayers }: CesiumGlobeProviderProps) {
  const {
    containerRef, viewer, status, error, requestRender,
    flyTo, setQuality, startOrbit, stopOrbit, isOrbiting,
  } = useCesium();

  const [layers, setLayers] = useState<LayerState>({
    ...DEFAULT_LAYER_STATE,
    ...initialLayers,
  });

  const handleLayerChange = useCallback((key: LayerKey, value: boolean) => {
    setLayers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const viewerReady = status === "ready" && viewer !== null;

  return (
    <GlobeContext.Provider
      value={{
        viewer,
        scene: viewer ? viewer.scene : null,
        viewerReady,
        status,
        layers,
        flyTo,
        requestRender,
        startOrbit,
        stopOrbit,
        isOrbiting,
        handleLayerChange,
        containerRef,
        error,
        setQuality,
      }}
    >
      {children}
    </GlobeContext.Provider>
  );
}
