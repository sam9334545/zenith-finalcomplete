/**
 * safeColor.ts
 *
 * Provides a guaranteed-valid Cesium.Color for use in entity properties.
 * Also wraps the result in Cesium.ConstantProperty so Cesium's pick pipeline
 * (Scene.pick → UniformFloatVec3.set) always receives a resolved Color
 * with numeric .red / .green / .blue / .alpha — never undefined.
 */

export function safeColor(Cesium: any, value: any): any {
  try {
    if (!value) return Cesium.Color.WHITE;

    if (typeof value === "string") {
      if (!value.trim()) return Cesium.Color.WHITE;
      const parsed = Cesium.Color.fromCssColorString(value);
      return (parsed &&
        typeof parsed.red === "number" &&
        typeof parsed.green === "number" &&
        typeof parsed.blue === "number")
        ? parsed
        : Cesium.Color.WHITE;
    }

    if (
      typeof value.red === "number" &&
      typeof value.green === "number" &&
      typeof value.blue === "number" &&
      typeof value.alpha === "number"
    ) {
      return value;
    }

    return Cesium.Color.WHITE;
  } catch {
    return Cesium.Color.WHITE;
  }
}

/**
 * Wraps a safeColor result in Cesium.ConstantProperty.
 * This prevents Cesium's internal auto-wrap from ever receiving undefined.
 * Use this for every point.color, label.fillColor, label.outlineColor, etc.
 */
export function safeColorProp(Cesium: any, value: any): any {
  return new Cesium.ConstantProperty(safeColor(Cesium, value));
}

/**
 * Wraps a safe ColorMaterialProperty for polyline.material / path.material.
 */
export function safeColorMaterial(Cesium: any, value: any): any {
  return new Cesium.ColorMaterialProperty(safeColor(Cesium, value));
}
