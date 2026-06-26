"use client";

import { useEffect } from "react";
import { useGlobe } from "./CesiumGlobe";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

export function ObserverPinLayer() {
  const { viewer, status } = useGlobe();
  const { lat, lng, locationName } = useObserverLocation();

  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    let pinEntity = viewer.entities.getById("observer-pin");
    const position = Cesium.Cartesian3.fromDegrees(lng, lat, 0);

    if (!pinEntity) {
      pinEntity = viewer.entities.add({
        id: "observer-pin",
        name: "Observer Observatory",
        position: new Cesium.CallbackProperty(() => Cesium.Cartesian3.fromDegrees(lng, lat, 0), false),
        point: {
          pixelSize: 10,
          color: Cesium.Color.fromCssColorString("#00f2fe"),
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 1.5,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: `OBSERVER: ${locationName}`,
          font: "bold 10px monospace",
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -18),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
    } else {
      pinEntity.position = new Cesium.CallbackProperty(() => Cesium.Cartesian3.fromDegrees(lng, lat, 0), false);
      if (pinEntity.label) {
        pinEntity.label.text = new Cesium.ConstantProperty(`OBSERVER: ${locationName}`) as any;
      }
    }
  }, [viewer, status, lat, lng, locationName]);

  useEffect(() => {
    return () => {
      if (viewer) {
        viewer.entities.removeById("observer-pin");
      }
    };
  }, [viewer]);

  return null;
}
