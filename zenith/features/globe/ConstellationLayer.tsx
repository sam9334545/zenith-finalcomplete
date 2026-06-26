"use client";

import { useEffect } from "react";
import { useGlobe } from "./GlobeProvider";
import { useConstellations } from "@/hooks/useConstellations";
import { safeColorProp, safeColorMaterial } from "./safeColor";

export function ConstellationLayer() {
  const { viewer, viewerReady, layers, requestRender } = useGlobe();
  const { data: constellations } = useConstellations(22.8067, 86.2029);

  useEffect(() => {
    if (!viewerReady || !viewer?.entities || !constellations) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const starColorProp        = safeColorProp(Cesium, new Cesium.Color(1.0,  1.0,  1.0,  0.9));
    const starOutlineProp      = safeColorProp(Cesium, new Cesium.Color(0.0,  0.0,  0.0,  1.0));
    const starLabelColorProp   = safeColorProp(Cesium, new Cesium.Color(0.58, 0.64, 0.72, 1.0));
    const lineMaterial         = safeColorMaterial(Cesium, new Cesium.Color(0.655, 0.545, 0.98, 0.35));
    const consLabelColorProp   = safeColorProp(Cesium, new Cesium.Color(0.753, 0.518, 0.988, 1.0));
    const consLabelOutlineProp = safeColorProp(Cesium, new Cesium.Color(0.0,  0.0,  0.0,  1.0));

    constellations.forEach((c) => {
      const starCartesians: any[] = [];

      c.stars.forEach((star, sIdx) => {
        const starEntityId = `constellation-star-${c.id}-${sIdx}`;
        const position = Cesium.Cartesian3.fromDegrees(star.ra, star.dec, 30_000_000);
        starCartesians.push(position);

        const size = Math.max(3, Math.min(10, 10 - star.mag * 2.5));

        let entity = viewer.entities.getById(starEntityId);
        if (!entity) {
          viewer.entities.add({
            id: starEntityId,
            name: star.name,
            position,
            point: {
              pixelSize: size,
              color: starColorProp,
              outlineColor: starOutlineProp,
              outlineWidth: 1,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
            label: {
              text: star.name,
              font: "9px monospace",
              fillColor: starLabelColorProp,
              style: Cesium.LabelStyle.FILL,
              pixelOffset: new Cesium.Cartesian2(0, 10),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
            show: layers.constellations,
          });
        } else {
          entity.show = layers.constellations;
        }
      });

      c.connections.forEach((conn, lIdx) => {
        const lineEntityId = `constellation-line-${c.id}-${lIdx}`;
        const idx1 = conn[0];
        const idx2 = conn[1];

        if (typeof idx1 !== "number" || typeof idx2 !== "number") return;

        const star1 = starCartesians[idx1];
        const star2 = starCartesians[idx2];
        if (!star1 || !star2) return;

        let entity = viewer.entities.getById(lineEntityId);
        if (!entity) {
          viewer.entities.add({
            id: lineEntityId,
            name: `${c.name} line`,
            polyline: {
              positions: [star1, star2],
              width: 1.5,
              material: lineMaterial,
              clampToGround: false,
            },
            show: layers.constellations,
          });
        } else {
          entity.show = layers.constellations;
        }
      });

      if (starCartesians.length === 0) return;

      const labelEntityId = `constellation-label-${c.id}`;
      let avgRa = 0;
      let avgDec = 0;
      c.stars.forEach((s) => { avgRa += s.ra; avgDec += s.dec; });
      avgRa  /= c.stars.length;
      avgDec /= c.stars.length;

      const labelPosition = Cesium.Cartesian3.fromDegrees(avgRa, avgDec, 29_000_000);

      let entity = viewer.entities.getById(labelEntityId);
      if (!entity) {
        viewer.entities.add({
          id: labelEntityId,
          name: c.name,
          position: labelPosition,
          label: {
            text: c.name.toUpperCase(),
            font: "bold 13px sans-serif",
            fillColor: consLabelColorProp,
            outlineColor: consLabelOutlineProp,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          description: `
            <div style="padding:12px;background:#080c1a;color:#e8e9f0;border-radius:8px;max-width:240px;font-family:monospace">
              <b style="color:#c084fc">${c.name} (${c.abbreviation})</b><br/>
              <span style="color:#9091af">Brightest: ${c.brightestStar}</span><br/>
              <span style="color:#9091af">Best month: ${c.bestMonth}</span><br/>
              <span style="color:#9091af;font-size:10px">${c.description}</span>
            </div>
          `,
          show: layers.constellations,
        });
      } else {
        entity.show = layers.constellations;
      }
    });

    requestRender();
  }, [viewer, viewerReady, constellations, layers.constellations, requestRender]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      if (!viewer.entities) return;
      try {
        viewer.entities.values
          .filter((entity: any) => entity.id.startsWith("constellation-"))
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
