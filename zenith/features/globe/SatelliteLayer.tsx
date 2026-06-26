"use client";

import { useEffect } from "react";
import { useGlobe } from "./GlobeProvider";
import { useSatellites } from "@/hooks/useSatellites";
import { safeColorProp, safeColorMaterial } from "./safeColor";

export function SatelliteLayer() {
  const { viewer, viewerReady, layers, requestRender } = useGlobe();
  const { data } = useSatellites(22.8067, 86.2029);

  useEffect(() => {
    if (!viewerReady || !viewer?.entities || !data) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // ConstantProperty wrappers — Cesium pick pipeline always gets a resolved
    // Color with numeric .red/.green/.blue and never auto-wraps undefined.
    const satPointColorProp  = safeColorProp(Cesium, new Cesium.Color(0.490, 0.827, 0.988, 1.0));
    const satLabelColorProp  = safeColorProp(Cesium, new Cesium.Color(0.796, 0.835, 0.882, 1.0));
    const outlineColorProp   = safeColorProp(Cesium, new Cesium.Color(0.0,   0.0,   0.0,   1.0));

    const satellites = data.satellites || [];
    const activeIds = new Set<string>();

    satellites.forEach((sat) => {
      const entityId = `sat-${sat.id}`;
      activeIds.add(entityId);

      const position = Cesium.Cartesian3.fromDegrees(sat.lng, sat.lat, sat.alt);

      let entity = viewer.entities.getById(entityId);
      if (!entity) {
        entity = viewer.entities.add({
          id: entityId,
          name: sat.name,
          position,
          point: {
            pixelSize: 8,
            color: satPointColorProp,
            outlineColor: outlineColorProp,
            outlineWidth: 1,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: {
            text: sat.name.replace(" (ZARYA)", "").replace(" (TIANGONG)", ""),
            font: "10px sans-serif",
            fillColor: satLabelColorProp,
            outlineColor: outlineColorProp,
            outlineWidth: 1,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -12),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          description: `
            <div style="padding:12px;background:#080c1a;color:#e8e9f0;border-radius:8px;max-width:200px;font-family:monospace">
              <b style="color:#7dd3fc">${sat.name}</b><br/>
              <span style="color:#9091af">ID: ${sat.id}</span><br/>
              <span style="color:#9091af">Velocity: ${sat.velocity.toLocaleString()} km/h</span><br/>
              <span style="color:#9091af">Altitude: ${Math.round(sat.alt / 1000)} km</span>
            </div>
          `,
        });
      } else {
        entity.position = position;
        entity.show = layers.satellites;
      }
    });

    // Remove stale satellite entities
    viewer.entities.values.forEach((entity: any) => {
      if (entity.id.startsWith("sat-") && !activeIds.has(entity.id)) {
        viewer.entities.remove(entity);
      }
    });

    requestRender();
  }, [viewer, viewerReady, data, layers.satellites, requestRender]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      if (!viewer.entities) return;
      try {
        viewer.entities.values
          .filter((entity: any) => entity.id.startsWith("sat-"))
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
