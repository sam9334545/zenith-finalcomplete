"use client";

/**
 * hooks/useCameraFollow.ts
 *
 * Smooth camera tracking and focus system for CesiumJS.
 * Features:
 *  - "focus" mode: single cinematic fly-to zoom transition to the target entity
 *  - "track" mode: continuous frame-rate locked camera follow using preUpdate
 *  - Automatically releases and resets camera transform on toggle off or unmount
 */

import { useEffect, useRef } from "react";

export type FollowMode = "none" | "focus" | "track";

interface UseCameraFollowProps {
  viewer: any;
  targetEntity: any; // Cesium.Entity | null
  followMode: FollowMode;
  onModeChange?: (mode: FollowMode) => void;
}

export function useCameraFollow({
  viewer,
  targetEntity,
  followMode,
  onModeChange,
}: UseCameraFollowProps) {
  const preUpdateRef = useRef<any>(null);
  const prevEntityIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // 1. Remove previous preUpdate listener if any
    if (preUpdateRef.current) {
      try {
        viewer.scene.preUpdate.removeEventListener(preUpdateRef.current);
      } catch {}
      preUpdateRef.current = null;
    }

    // Reset camera transform constraint
    try {
      viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
    } catch {}

    if (!targetEntity || followMode === "none") {
      prevEntityIdRef.current = null;
      return;
    }

    const entityId = targetEntity.id;

    // 2. FOCUS MODE: One-shot cinematic flyTo
    if (followMode === "focus") {
      prevEntityIdRef.current = entityId;
      try {
        // Retrieve position safely
        const time = viewer.clock.currentTime;
        const posCartesian = targetEntity.position?.getValue(time);
        if (posCartesian) {
          // Determine appropriate zoom distance based on object type
          let range = 1_500_000; // default for satellites
          const desc = targetEntity.description?.getValue(time);
          if (desc) {
            try {
              const meta = JSON.parse(desc);
              if (meta.type === "iss" || meta.category === "Station") {
                range = 900_000;
              } else if (targetEntity.id.startsWith("planet-")) {
                // Larger range for planets
                range = 50_000_000;
              }
            } catch {}
          }

          viewer.camera.flyTo({
            destination: posCartesian,
            duration: 2.2,
            offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-35), range),
            easingFunction: Cesium.EasingFunction.QUARTIC_IN_OUT,
            complete: () => {
              // Transition back to none or track as preferred
              if (onModeChange && followMode === "focus") {
                onModeChange("none");
              }
            }
          });
        } else {
          // Fallback to default flyTo
          viewer.flyTo(targetEntity, {
            duration: 2.0,
            offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-35), 1_500_000)
          });
        }
      } catch (err) {
        console.warn("Focus flyTo failed", err);
      }
      return;
    }

    // 3. TRACK MODE: Lock camera to moving entity position natively
    if (followMode === "track") {
      prevEntityIdRef.current = entityId;

      // Use Cesium's native trackedEntity for smooth, interactive camera tracking
      viewer.trackedEntity = targetEntity;

      // Apply initial smooth fly-to transition to focus on the tracked entity
      try {
        const time = viewer.clock.currentTime;
        const posCartesian = targetEntity.position?.getValue(time);
        if (posCartesian) {
          let range = 1_500_000;
          const desc = targetEntity.description?.getValue(time);
          if (desc) {
            try {
              const meta = JSON.parse(desc);
              if (meta.type === "iss" || meta.category === "Station") {
                range = 900_000;
              } else if (targetEntity.id.startsWith("planet-")) {
                range = 50_000_000;
              }
            } catch {}
          }
          viewer.camera.flyTo({
            destination: posCartesian,
            duration: 2.2,
            offset: new Cesium.HeadingPitchRange(viewer.camera.heading, Cesium.Math.toRadians(-35), range),
            easingFunction: Cesium.EasingFunction.QUARTIC_IN_OUT,
          });
        }
      } catch (err) {
        console.warn("Track flyTo failed", err);
      }
    }

    return () => {
      if (preUpdateRef.current) {
        try {
          viewer.scene.preUpdate.removeEventListener(preUpdateRef.current);
        } catch {}
        preUpdateRef.current = null;
      }
      if (viewer && !viewer.isDestroyed()) {
        try {
          viewer.trackedEntity = undefined;
        } catch {}
      }
      // Reset transform constraint
      if (Cesium) {
        try {
          viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
        } catch {}
      }
    };
  }, [viewer, targetEntity, followMode, onModeChange]);
}
