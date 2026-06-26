"use client";

import { useEffect } from "react";
import { useGlobe } from "./GlobeProvider";
import { useSatellites } from "@/hooks/useSatellites";
import { safeColorMaterial } from "./safeColor";

export function OrbitPathLayer() {
  const { viewer, viewerReady, layers, requestRender } = useGlobe();
  const { data } = useSatellites(22.8067, 86.2029);

  useEffect(() => {
    if (!viewerReady || !viewer?.entities || !data) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const orbitMaterial = safeColorMaterial(Cesium, new Cesium.Color(0.49, 0.827, 0.988, 0.2));

    const satellites = data.satellites || [];
    const activeOrbitIds = new Set<string>();

    satellites.forEach((sat) => {
      const orbitId = `orbit-${sat.id}`;
      activeOrbitIds.add(orbitId);

      if (layers.orbitPaths) {
        const numPoints = 60;
        const radius    = 6_371_000 + sat.alt;
        const seed      = parseInt(sat.id, 10) || 0;
        const incRad    = ((seed % 90) * Math.PI) / 180;
        const phase     = (seed % 360) * (Math.PI / 180);
        const points: any[] = [];

        for (let i = 0; i <= numPoints; i++) {
          const u = (i / numPoints) * 2 * Math.PI;
          points.push(new Cesium.Cartesian3(
            radius * Math.cos(u + phase),
            radius * Math.sin(u + phase) * Math.cos(incRad),
            radius * Math.sin(u + phase) * Math.sin(incRad),
          ));
        }

        let entity = viewer.entities.getById(orbitId);
        if (!entity) {
          viewer.entities.add({
            id: orbitId,
            name: `${sat.name} Orbit`,
            polyline: {
              positions: points,
              width: 1,
              material: orbitMaterial,
              clampToGround: false,
            },
            show: true,
          });
        } else {
          if (entity.polyline) {
            entity.polyline.positions = new Cesium.ConstantProperty(points);
          }
          entity.show = true;
        }
      } else {
        const entity = viewer.entities.getById(orbitId);
        if (entity) entity.show = false;
      }
    });

    // Remove stale orbit paths
    viewer.entities.values.forEach((entity: any) => {
      if (entity.id.startsWith("orbit-") && !activeOrbitIds.has(entity.id)) {
        viewer.entities.remove(entity);
      }
    });

    requestRender();
  }, [viewer, viewerReady, data, layers.orbitPaths, requestRender]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      if (!viewer.entities) return;
      try {
        viewer.entities.values
          .filter((entity: any) => entity.id.startsWith("orbit-"))
          .forEach((entity: any) => viewer.entities.remove(entity));
      } catch (error) {
        console.error(error);
      }
    };
  }, [viewer]);

  if (!viewerReady || !viewer || !viewer.entities) {
    return null;
  }

  return null;
}
