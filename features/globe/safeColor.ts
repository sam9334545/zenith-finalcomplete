/**
 * safeColor.ts
 *
 * Provides a guaranteed-valid Cesium.Color for use in entity properties.
 * Also wraps the result in Cesium.ConstantProperty so Cesium's pick pipeline
 * (Scene.pick → UniformFloatVec3.set) always receives a resolved Color
 * with numeric .red / .green / .blue / .alpha — never undefined.
 *
 * KEY FIX: Added deep defensive checks for null/undefined objects and
 * partial Color instances to prevent "Cannot read properties of undefined
 * (reading 'red')" crash during high-frequency Cesium rendering.
 */

function isValidCesiumColor(value: any): boolean {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    typeof value.red === "number" &&
    typeof value.green === "number" &&
    typeof value.blue === "number" &&
    typeof value.alpha === "number" &&
    !isNaN(value.red) &&
    !isNaN(value.green) &&
    !isNaN(value.blue) &&
    !isNaN(value.alpha)
  );
}

export function safeColor(Cesium: any, value: any): any {
  // Guard: Cesium module not loaded yet
  if (!Cesium || !Cesium.Color) return { red: 1, green: 1, blue: 1, alpha: 1 };

  try {
    // Null / undefined / false / 0 → WHITE
    if (value === null || value === undefined || value === false) {
      return Cesium.Color.WHITE;
    }

    // String CSS color
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return Cesium.Color.WHITE;
      try {
        const parsed = Cesium.Color.fromCssColorString(trimmed);
        return isValidCesiumColor(parsed) ? parsed : Cesium.Color.WHITE;
      } catch {
        return Cesium.Color.WHITE;
      }
    }

    // Already a valid Cesium.Color instance
    if (isValidCesiumColor(value)) {
      return value;
    }

    // Partial object: try to clone with fallbacks for missing channels
    if (typeof value === "object") {
      const r = typeof value.red === "number" && !isNaN(value.red) ? value.red : 1;
      const g = typeof value.green === "number" && !isNaN(value.green) ? value.green : 1;
      const b = typeof value.blue === "number" && !isNaN(value.blue) ? value.blue : 1;
      const a = typeof value.alpha === "number" && !isNaN(value.alpha) ? value.alpha : 1;
      return new Cesium.Color(
        Math.max(0, Math.min(1, r)),
        Math.max(0, Math.min(1, g)),
        Math.max(0, Math.min(1, b)),
        Math.max(0, Math.min(1, a))
      );
    }

    return Cesium.Color.WHITE;
  } catch {
    return Cesium.Color ? Cesium.Color.WHITE : { red: 1, green: 1, blue: 1, alpha: 1 };
  }
}

/**
 * Wraps a safeColor result in Cesium.ConstantProperty.
 * This prevents Cesium's internal auto-wrap from ever receiving undefined.
 * Use this for every point.color, label.fillColor, label.outlineColor, etc.
 */
export function safeColorProp(Cesium: any, value: any): any {
  if (!Cesium || !Cesium.ConstantProperty) return undefined;
  return new Cesium.ConstantProperty(safeColor(Cesium, value));
}

/**
 * Wraps a safe ColorMaterialProperty for polyline.material / path.material.
 */
export function safeColorMaterial(Cesium: any, value: any): any {
  if (!Cesium || !Cesium.ColorMaterialProperty) return undefined;
  return new Cesium.ColorMaterialProperty(safeColor(Cesium, value));
}
