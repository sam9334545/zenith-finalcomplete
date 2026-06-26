"use client";

/**
 * hooks/useEntityPicker.ts
 *
 * Wraps Cesium ScreenSpaceEventHandler to emit hover and click events
 * for any entity in the globe. Used by HoverTooltip and ObjectDetailPanel.
 *
 * Usage:
 *   const picker = useEntityPicker(viewer);
 *   picker.hoveredEntity  // currently hovered entity or null
 *   picker.clickedEntity  // last clicked entity or null
 *   picker.mousePosition  // { x, y } screen coords
 */

import { useEffect, useRef, useState, useCallback } from "react";

export interface PickedEntity {
  id: string;
  name: string;
  description?: string;
  // Raw Cesium entity for rich data access
  raw: any;
}

interface MousePosition {
  x: number;
  y: number;
}

interface EntityPickerResult {
  hoveredEntity: PickedEntity | null;
  clickedEntity: PickedEntity | null;
  mousePosition: MousePosition;
  clearClicked: () => void;
}

export function useEntityPicker(viewer: any | null): EntityPickerResult {
  const [hoveredEntity, setHoveredEntity] = useState<PickedEntity | null>(null);
  const [clickedEntity, setClickedEntity] = useState<PickedEntity | null>(null);
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0 });

  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const handlerRef = useRef<any>(null);

  useEffect(() => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // Cleanup any previous handler
    handlerRef.current?.destroy();

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handlerRef.current = handler;

    // HOVER: debounced 150ms
    handler.setInputAction((movement: any) => {
      const pos = movement.endPosition;
      setMousePosition({ x: pos.x, y: pos.y });

      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);

      hoverTimerRef.current = setTimeout(() => {
        try {
          const picked = viewer.scene.pick(pos);
          if (Cesium.defined(picked) && picked.id) {
            const entity = picked.id;
            const time = viewer.clock.currentTime;
            const desc = entity.description?.getValue(time) ?? "";
            setHoveredEntity({
              id: entity.id ?? "",
              name: entity.name ?? entity.id ?? "",
              description: typeof desc === "string" ? desc : JSON.stringify(desc),
              raw: entity,
            });
          } else {
            setHoveredEntity(null);
          }
        } catch {
          setHoveredEntity(null);
        }
      }, 150);
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // CLICK
    handler.setInputAction((click: any) => {
      try {
        const picked = viewer.scene.pick(click.position);
        if (Cesium.defined(picked) && picked.id) {
          const entity = picked.id;
          const time = viewer.clock.currentTime;
          const desc = entity.description?.getValue(time) ?? "";
          setClickedEntity({
            id: entity.id ?? "",
            name: entity.name ?? entity.id ?? "",
            description: typeof desc === "string" ? desc : JSON.stringify(desc),
            raw: entity,
          });
        } else {
          // Click on empty space clears selection
          setClickedEntity(null);
        }
      } catch {
        setClickedEntity(null);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      handler.destroy();
    };
  }, [viewer]);

  const clearClicked = useCallback(() => setClickedEntity(null), []);

  return { hoveredEntity, clickedEntity, mousePosition, clearClicked };
}
