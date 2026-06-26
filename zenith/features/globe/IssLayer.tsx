"use client";

import { useEffect, useMemo } from "react";
import { useIssPosition } from "@/hooks/useIss";
import { useGlobe } from "./GlobeProvider";
import { safeColorProp, safeColorMaterial } from "./safeColor";

const ORBIT_INCLINATION = 51.64;
const ORBIT_POINTS      = 120;

function toRadians(deg: number) {
  return (deg * Math.PI) / 180;
}

function buildOrbitPositions(latitude: number, longitude: number, altitudeKm: number) {
  const positions: number[] = [];
  const radius = (6371 + altitudeKm) * 1000;
  const phase  = longitude;

  for (let i = 0; i <= ORBIT_POINTS; i++) {
    const angle = (i / ORBIT_POINTS) * 360;
    const lng   = longitude + angle;
    const lat   = ORBIT_INCLINATION * Math.sin(toRadians(angle - phase));
    positions.push(lng, lat, radius);
  }
  return positions;
}

interface IssLayerProps {
  followIss: boolean;
}

export function IssLayer({ followIss }: IssLayerProps) {
  const { viewer, viewerReady, layers, flyTo, requestRender } = useGlobe();
  const { data } = useIssPosition();

  const orbitFlat = useMemo(() => {
    if (!data) return [] as number[];
    return buildOrbitPositions(data.latitude, data.longitude, data.altitude);
  }, [data]);

  useEffect(() => {
    if (!viewerReady || !viewer?.entities || !data) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // All colors wrapped in ConstantProperty — Cesium pick pipeline always
    // receives a resolved Color object, never undefined.
    const cyanProp   = safeColorProp(Cesium, new Cesium.Color(0.0, 1.0, 1.0, 1.0));
    const whiteProp  = safeColorProp(Cesium, new Cesium.Color(1.0, 1.0, 1.0, 1.0));
    const blackProp  = safeColorProp(Cesium, new Cesium.Color(0.0, 0.0, 0.0, 1.0));
    const orbitMat   = safeColorMaterial(Cesium, new Cesium.Color(0.0, 1.0, 1.0, 0.5));

    const position = Cesium.Cartesian3.fromDegrees(
      data.longitude,
      data.latitude,
      data.altitude * 1000
    );

    let issEntity = viewer.entities.getById("iss-marker");
    if (!issEntity) {
      issEntity = viewer.entities.add({
        id: "iss-marker",
        name: "International Space Station",
        position,
        point: {
          pixelSize: 14,
          color: cyanProp,
          outlineColor: whiteProp,
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: "ISS",
          font: "bold 14px Arial",
          fillColor: whiteProp,
          outlineColor: blackProp,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -24),
        },
        description: `
          <div style="padding:12px;background:#080c1a;color:#e8e9f0;border-radius:8px;max-width:220px;font-family:monospace">
            <b style="color:#00ffff">International Space Station</b><br/>
            <span style="color:#9091af">Alt: ${Math.round(data.altitude)} km</span><br/>
            <span style="color:#9091af">Vel: ${Math.round(data.velocity).toLocaleString()} km/h</span><br/>
            <span style="color:#9091af">Lat: ${data.latitude.toFixed(4)}°  Lng: ${data.longitude.toFixed(4)}°</span>
          </div>
        `,
      });
    } else {
      issEntity.position = position;
      issEntity.show = layers.iss;
    }

    let orbitEntity = viewer.entities.getById("iss-orbit");
    if (layers.orbitPaths && orbitFlat.length >= 9) {
      const orbitPositionCart = Cesium.Cartesian3.fromDegreesArrayHeights(orbitFlat);

      if (!orbitEntity) {
        orbitEntity = viewer.entities.add({
          id: "iss-orbit",
          polyline: {
            positions: orbitPositionCart,
            width: 2,
            material: orbitMat,
            clampToGround: false,
          },
        });
      } else if (orbitEntity.polyline) {
        orbitEntity.polyline.positions = new Cesium.ConstantProperty(orbitPositionCart);
        orbitEntity.show = true;
      }
    } else if (orbitEntity) {
      orbitEntity.show = false;
    }

    if (!layers.iss && issEntity) {
      issEntity.show = false;
    }

    requestRender();
  }, [viewer, viewerReady, data, layers.iss, layers.orbitPaths, orbitFlat, requestRender]);

  useEffect(() => {
    if (!viewer || !viewerReady || !data || !followIss) return;
    flyTo(data.latitude, data.longitude, (data.altitude + 300) * 1000);
  }, [data, followIss, flyTo, viewer, viewerReady]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      if (!viewer.entities) return;
      try {
        viewer.entities.removeById("iss-marker");
        viewer.entities.removeById("iss-orbit");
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
