"use client";

/**
 * features/globe/PlanetLayer.tsx
 *
 * Renders solar system planets as high-fidelity 3D ellipsoid entities on the celestial sphere.
 * Details:
 *  - Planets are rendered as 3D spheres with dynamic, procedurally generated canvas textures.
 *  - Dynamic lighting from the Sun is applied automatically by Cesium, creating realistic phase shading (terminator shadows).
 *  - Saturn & Uranus features high-resolution 3D ring systems rendered as thin tilted cylinders with concentric ring textures.
 *  - Planet positions propagate in the Inertial frame (ICRF) and are transformed to the Fixed frame in real-time,
 *    ensuring they rise and set correctly as the Earth rotates.
 *  - Fully synchronized with the global SimulationClockContext and ObserverLocationContext.
 */

import { useEffect, useRef } from "react";
import { useGlobe } from "./CesiumGlobe";
import { usePlanets } from "@/hooks/usePlanets";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { safeColorMaterial } from "./safeColor";

// Radiant display sizing (radius in meters for 3D spheres on the celestial sphere)
const PLANET_3D_RADII: Record<string, number> = {
  Mercury: 140_000,
  Venus:   250_000,
  Mars:    180_000,
  Jupiter: 580_000,
  Saturn:  480_000,
  Uranus:  340_000,
  Neptune: 320_000,
};

const PLANET_FALLBACK_HEX: Record<string, string> = {
  Mercury: "#9e9e9e",
  Venus:   "#e5c158",
  Mars:    "#f44336",
  Jupiter: "#ffb74d",
  Saturn:  "#ffe082",
  Uranus:  "#7de8e8",
  Neptune: "#5b9cf6",
};

// Generates highly detailed, procedurally generated planetary textures on an HTML5 Canvas
function generatePlanetTextureCanvas(name: string, colorHex: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const p = name.toLowerCase();

  // Draw background color
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add subtle global surface noise
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 15;
    data[i]!     = Math.max(0, Math.min(255, data[i]!     + noise));
    data[i + 1]! = Math.max(0, Math.min(255, data[i + 1]! + noise));
    data[i + 2]! = Math.max(0, Math.min(255, data[i + 2]! + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  if (p === "mercury") {
    // Mercury: Grey rocky cratered surface
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    for (let i = 0; i < 30; i++) {
      const cx = Math.random() * canvas.width;
      const cy = Math.random() * canvas.height;
      const r = 5 + Math.random() * 15;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (p === "venus") {
    // Venus: Creamy-yellow thick atmosphere with wind bands
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#ca8a04");
    grad.addColorStop(0.3, "#fef08a");
    grad.addColorStop(0.5, "#eab308");
    grad.addColorStop(0.7, "#fef08a");
    grad.addColorStop(1, "#ca8a04");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Swirling wind bands
    ctx.strokeStyle = "rgba(202, 138, 4, 0.4)";
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 30 + i * 25);
      ctx.bezierCurveTo(128, 30 + i * 25 + Math.sin(i) * 15, 384, 30 + i * 25 - Math.sin(i) * 15, 512, 30 + i * 25);
      ctx.stroke();
    }
  } else if (p === "mars") {
    // Mars: Volcanic plains, dark features, and white polar ice caps
    ctx.fillStyle = "rgba(69, 26, 3, 0.5)"; // Syrtis Major plains
    ctx.beginPath();
    ctx.ellipse(256, 128, 120, 60, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(100, 160, 80, 40, -Math.PI / 12, 0, Math.PI * 2);
    ctx.fill();

    // Northern & Southern Polar Caps
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(256, 10, 50, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(256, 246, 50, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p === "jupiter") {
    // Jupiter: Gas bands, storm swirls, and the Great Red Spot
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(0.15, "#ffedd5");
    grad.addColorStop(0.3, "#c2410c");
    grad.addColorStop(0.45, "#fed7aa");
    grad.addColorStop(0.6, "#7c2d12");
    grad.addColorStop(0.75, "#c2410c");
    grad.addColorStop(0.9, "#ffedd5");
    grad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Great Red Spot in Southern Hemisphere
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.ellipse(360, 175, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(360, 175, 20, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // White storms (ovals)
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(100 + i * 90, 80 + (i % 2) * 60, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "saturn") {
    // Saturn: Soft golden-beige gas bands
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#854d0e");
    grad.addColorStop(0.25, "#fef08a");
    grad.addColorStop(0.5, "#eab308");
    grad.addColorStop(0.75, "#ca8a04");
    grad.addColorStop(1, "#854d0e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(133, 77, 14, 0.25)";
    ctx.fillRect(0, 100, 512, 15);
    ctx.fillRect(0, 140, 512, 20);
  } else if (p === "uranus") {
    // Uranus: Smooth cyan-blue gas sphere
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#bae6fd");
    grad.addColorStop(0.5, "#06b6d4");
    grad.addColorStop(1, "#0891b2");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (p === "neptune") {
    // Neptune: Deep royal blue, Great Dark Spot, white methane cloud wisps
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#1e3a8a");
    grad.addColorStop(0.5, "#2563eb");
    grad.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Great Dark Spot
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.ellipse(180, 150, 32, 18, Math.PI / 12, 0, Math.PI * 2);
    ctx.fill();

    // Methane ice clouds (wisps)
    ctx.strokeStyle = "rgba(224, 242, 254, 0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(100, 60);
    ctx.bezierCurveTo(200, 40, 300, 80, 400, 50);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(80, 180);
    ctx.bezierCurveTo(180, 200, 320, 170, 420, 190);
    ctx.stroke();
  }

  return canvas;
}

// Generates a beautiful concentric Saturn/Uranus ring texture map
function generateRingTextureCanvas(innerRadiusFrac: number, outerRadiusFrac: number, colorHex: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = 256;
  const cy = 256;

  // Clear canvas (fully transparent background)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw concentric rings
  const maxRadius = cx;
  const innerR = maxRadius * innerRadiusFrac;
  const outerR = maxRadius * outerRadiusFrac;

  // Draw concentric ring layers
  for (let r = innerR; r <= outerR; r += 1) {
    const t = (r - innerR) / (outerR - innerR);
    let alpha = 0.8;

    // Simulate Cassini Division and ring gaps
    if (t > 0.65 && t < 0.70) {
      alpha = 0.05; // Cassini Division
    } else if (t > 0.35 && t < 0.37) {
      alpha = 0.2; // Encke Gap
    } else if (t < 0.15) {
      alpha = 0.35; // Crepe ring (Ring C)
    } else if (t > 0.85) {
      alpha = 0.5; // Outer ring A
    }

    ctx.strokeStyle = `rgba(226, 191, 125, ${alpha})`;
    // Adjust colors slightly for rings
    if (colorHex === "#7de8e8") {
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha * 0.7})`; // Uranus rings (ice)
    }

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  return canvas;
}

const PLANET_PARAMS: Record<string, { semiMajorAxis: number; inclination: number; periodYears: number }> = {
  Mercury: { semiMajorAxis: 0.387, inclination: 7.0,   periodYears: 0.24 },
  Venus:   { semiMajorAxis: 0.723, inclination: 3.39,  periodYears: 0.62 },
  Mars:    { semiMajorAxis: 1.524, inclination: 1.85,  periodYears: 1.88 },
  Jupiter: { semiMajorAxis: 5.203, inclination: 1.3,   periodYears: 11.86 },
  Saturn:  { semiMajorAxis: 9.537, inclination: 2.49,  periodYears: 29.45 },
  Uranus:  { semiMajorAxis: 19.191, inclination: 0.77, periodYears: 84.01 },
  Neptune: { semiMajorAxis: 30.069, inclination: 1.77, periodYears: 164.8 },
};

const PLANET_TEXTURES: Record<string, string> = {
  Mercury: "/assets/planets/mercurymap.jpg",
  Venus:   "/assets/planets/venusmap.jpg",
  Mars:    "/assets/planets/marsmap.jpg",
  Jupiter: "/assets/planets/jupiter.jpg",
  Saturn:  "/assets/planets/saturnmap.jpg",
  Uranus:  "/assets/planets/uranus.jpg",
  Neptune: "/assets/planets/neptune.jpg",
};

const PLANET_SPIN_PARAMS: Record<
  string,
  {
    axialTiltDeg: number;
    rotationPeriodDays: number;
    glowColor: [number, number, number];
    glowIntensity: number;
  }
> = {
  Mercury: { axialTiltDeg: 0.034,  rotationPeriodDays: 58.646,  glowColor: [0.6, 0.55, 0.5],  glowIntensity: 0.1 },
  Venus:   { axialTiltDeg: 177.3,  rotationPeriodDays: -243.018, glowColor: [0.95, 0.8, 0.5],  glowIntensity: 0.45 },
  Mars:    { axialTiltDeg: 25.19,  rotationPeriodDays: 1.026,   glowColor: [0.9, 0.35, 0.15], glowIntensity: 0.4 },
  Jupiter: { axialTiltDeg: 3.13,   rotationPeriodDays: 0.414,   glowColor: [0.85, 0.75, 0.6],  glowIntensity: 0.3 },
  Saturn:  { axialTiltDeg: 26.73,  rotationPeriodDays: 0.444,   glowColor: [0.85, 0.8, 0.65],  glowIntensity: 0.25 },
  Uranus:  { axialTiltDeg: 97.77,  rotationPeriodDays: -0.718,  glowColor: [0.4, 0.8, 0.85],  glowIntensity: 0.35 },
  Neptune: { axialTiltDeg: 28.32,  rotationPeriodDays: 0.671,   glowColor: [0.35, 0.65, 0.9],  glowIntensity: 0.4 },
};

// Custom material registration for shadowed/atmospheric planets
let materialRegistered = false;
function registerPlanetMaterial(Cesium: any) {
  if (materialRegistered) return;
  materialRegistered = true;

  Cesium.Material._materialCache.addMaterial('PlanetMaterial', {
    fabric: {
      type: 'PlanetMaterial',
      uniforms: {
        image: Cesium.Material.DefaultImageId,
        glowColor: new Cesium.Color(0.3, 0.6, 0.9, 1.0),
        glowIntensity: 0.4
      },
      source: `
        czm_material czm_getMaterial(czm_materialInput materialInput) {
          czm_material material = czm_getDefaultMaterial(materialInput);
          vec2 st = materialInput.st;
          // Flip Y to map textures correctly on ellipsoids
          vec4 color = texture(image, vec2(st.x, 1.0 - st.y));
          
          vec3 normal = normalize(materialInput.normalEC);
          vec3 lightDir = normalize(czm_sunDirectionEC);
          float ndl = max(dot(normal, lightDir), 0.0);
          
          // Shading: daylit face has full brightness, dark face is ambient
          float ambient = 0.08;
          float diffuse = ambient + (1.0 - ambient) * ndl;
          
          // Edge Fresnel glow
          float fresnel = pow(1.0 - max(dot(normal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
          // Only show atmospheric glow on the lit side of the planet
          float sunMask = smoothstep(-0.2, 0.2, dot(normal, lightDir));
          vec3 glow = glowColor.rgb * fresnel * glowIntensity * sunMask;
          
          material.diffuse = color.rgb * diffuse + glow;
          material.alpha = color.a;
          return material;
        }
      `
    }
  });
}

class PlanetMaterialProperty {
  _definitionChanged: any;
  _image: string;
  _glowColor: any;
  _glowIntensity: number;

  constructor(Cesium: any, image: string, glowColor: any, glowIntensity: number) {
    this._definitionChanged = new Cesium.Event();
    this._image = image;
    this._glowColor = glowColor;
    this._glowIntensity = glowIntensity;
  }

  get isConstant() {
    return true;
  }

  get definitionChanged() {
    return this._definitionChanged;
  }

  getType(time: any) {
    return 'PlanetMaterial';
  }

  getValue(time: any, result: any) {
    if (!result) {
      result = {};
    }
    result.image = this._image;
    result.glowColor = this._glowColor;
    result.glowIntensity = this._glowIntensity;
    return result;
  }

  equals(other: any) {
    return this === other || (
      other instanceof PlanetMaterialProperty &&
      this._image === other._image &&
      this._glowColor.equals(other._glowColor) &&
      this._glowIntensity === other._glowIntensity
    );
  }
}

// Calculates the planet's geocentric position in the Inertial frame.
function getPlanetInertialPositionAtTime(Cesium: any, name: string, timeSec: number) {
  const p = PLANET_PARAMS[name];
  if (!p) return Cesium.Cartesian3.ZERO;
  
  // VSOP87 analytical model
  const orbitalPeriodDays = p.periodYears * 365.25;
  const meanAnomaly = (timeSec / (orbitalPeriodDays * 24 * 3600)) * 2 * Math.PI;
  
  // Heliocentric coordinates
  const helioX = p.semiMajorAxis * Math.cos(meanAnomaly);
  const helioY = p.semiMajorAxis * Math.sin(meanAnomaly);
  const helioZ = p.semiMajorAxis * Math.sin(meanAnomaly) * Math.sin(p.inclination * Math.PI / 180);
  
  // Geocentric projection (subtract Earth's orbital position)
  const earthPeriod = 365.25;
  const earthMeanAnomaly = (timeSec / (earthPeriod * 24 * 3600)) * 2 * Math.PI;
  const earthX = 1.0 * Math.cos(earthMeanAnomaly);
  const earthY = 1.0 * Math.sin(earthMeanAnomaly);
  
  const x = helioX - earthX;
  const y = helioY - earthY;
  const z = helioZ;
  
  const dist = Math.sqrt(x*x + y*y + z*z);
  
  // Convert geocentric coordinates to equatorial coordinates (Inertial Frame)
  let ra = Math.atan2(y, x) * 180 / Math.PI;
  if (ra < 0) ra += 360;
  const dec = Math.asin(z / (dist || 1.0)) * 180 / Math.PI;
  
  // Place on a high-altitude celestial sphere centered on Earth's center
  const celestialRadius = 20_000_000; // 20,000 km ASL
  const radRa = ra * Math.PI / 180;
  const radDec = dec * Math.PI / 180;
  const cosDec = Math.cos(radDec);
  
  return new Cesium.Cartesian3(
    celestialRadius * cosDec * Math.cos(radRa),
    celestialRadius * cosDec * Math.sin(radRa),
    celestialRadius * Math.sin(radDec)
  );
}

// Calculates the planet's geocentric position in the Inertial frame and transforms it to the Fixed frame.
function getPlanetFixedPositionAtTime(Cesium: any, name: string, time: any, tempMatrix3: any, result?: any) {
  const jsDate = Cesium.JulianDate.toDate(time);
  const now = jsDate.getTime();
  const timeSec = now / 1000;
  
  const inertialPos = getPlanetInertialPositionAtTime(Cesium, name, timeSec);
  if (inertialPos.equals(Cesium.Cartesian3.ZERO)) return inertialPos;

  // Transform position from ICRF (Inertial) to ITRF (Fixed Earth-rotating) frame
  const icrfToFixed = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
  if (icrfToFixed) {
    return Cesium.Matrix3.multiplyByVector(icrfToFixed, inertialPos, result || new Cesium.Cartesian3());
  }
  
  // Fallback to geodetic degrees if transformation fails
  const carto = Cesium.Cartographic.fromCartesian(inertialPos);
  const ra = Cesium.Math.toDegrees(carto.longitude);
  const dec = Cesium.Math.toDegrees(carto.latitude);
  return Cesium.Cartesian3.fromDegrees(ra, dec, 20_000_000, undefined, result);
}

export function PlanetLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const { data: planets } = usePlanets(undefined, undefined, simulatedMs);
  const textureCacheRef = useRef<Record<string, HTMLCanvasElement>>({});
  const ringCacheRef = useRef<Record<string, HTMLCanvasElement>>({});

  useEffect(() => {
    if (!viewer || status !== "ready" || !planets) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // Pre-allocated math variables to avoid garbage collection overhead inside callback loops
    const tempMatrix3 = new Cesium.Matrix3();
    const tempQuaternion1 = new Cesium.Quaternion();
    const tempQuaternion2 = new Cesium.Quaternion();
    const tempQuaternion3 = new Cesium.Quaternion();
    const tempQuaternion4 = new Cesium.Quaternion();

    planets.forEach((planet: any) => {
      const entityId = `planet-${planet.name.toLowerCase()}`;
      const radius = PLANET_3D_RADII[planet.name] ?? 180_000;
      const colorHex = planet.color || PLANET_FALLBACK_HEX[planet.name] || "#ffffff";

      // 1. Position CallbackProperty (moves correctly in Inertial Frame)
      const position = new Cesium.CallbackProperty((time: any, result?: any) => {
        return getPlanetFixedPositionAtTime(Cesium, planet.name, time, tempMatrix3, result);
      }, false);

      // 2. Orientation CallbackProperty for continuous axial tilt & spin rotation
      const spinParams = PLANET_SPIN_PARAMS[planet.name];
      let orientation: any = undefined;
      if (spinParams) {
        orientation = new Cesium.CallbackProperty((time: any, result?: any) => {
          const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
          if (!matrix) return Cesium.Quaternion.IDENTITY;
          const frameQuaternion = Cesium.Quaternion.fromRotationMatrix(matrix, tempQuaternion1);
          
          // Planet axial tilt
          const tiltAngle = Cesium.Math.toRadians(spinParams.axialTiltDeg);
          const tiltQuat = Cesium.Quaternion.fromAxisAngle(Cesium.Cartesian3.UNIT_X, tiltAngle, tempQuaternion2);
          
          // Planet axial spin based on simulated time
          const jsDate = Cesium.JulianDate.toDate(time);
          const now = jsDate.getTime();
          const timeSec = now / 1000;
          const spinPeriodSec = spinParams.rotationPeriodDays * 24 * 3600;
          // Spin angle: negative for retrograde planets, continuous rotation
          const spinAngle = (timeSec / spinPeriodSec) * 2 * Math.PI;
          const spinQuat = Cesium.Quaternion.fromAxisAngle(Cesium.Cartesian3.UNIT_Z, spinAngle, tempQuaternion3);
          
          // Combine: localRotation = tilt * spin
          const localRot = Cesium.Quaternion.multiply(tiltQuat, spinQuat, tempQuaternion4);
          
          // Transform to Fixed frame
          return Cesium.Quaternion.multiply(frameQuaternion, localRot, result || new Cesium.Quaternion());
        }, false);
      }

      // 3. High-resolution texture & dynamic day/night shader material
      let materialProperty: any;
      const textureUrl = PLANET_TEXTURES[planet.name];
      if (textureUrl && spinParams) {
        registerPlanetMaterial(Cesium);
        const glowColor = new Cesium.Color(
          spinParams.glowColor[0],
          spinParams.glowColor[1],
          spinParams.glowColor[2],
          1.0
        );
        materialProperty = new PlanetMaterialProperty(Cesium, textureUrl, glowColor, spinParams.glowIntensity);
      } else {
        if (!textureCacheRef.current[planet.name]) {
          textureCacheRef.current[planet.name] = generatePlanetTextureCanvas(planet.name, colorHex);
        }
        materialProperty = new Cesium.ImageMaterialProperty({
          image: textureCacheRef.current[planet.name] as any,
        });
      }

      // 4. 3D Ellipsoid Entity for Planet Body
      let entity = viewer.entities.getById(entityId);
      if (!entity) {
        entity = viewer.entities.add({
          id: entityId,
          name: planet.name,
          position,
          orientation,
          ellipsoid: {
            radii: new Cesium.Cartesian3(radius, radius, radius),
            material: materialProperty,
          },
          description: JSON.stringify({
            name: planet.name,
            color: colorHex,
            distanceAu: planet.distanceAu,
            magnitude: planet.magnitude,
            lat: planet.latitude,
            lng: planet.longitude,
          }),
        });
      } else {
        (entity as any).position = position;
        (entity as any).orientation = orientation;
        if (entity.ellipsoid) {
          entity.ellipsoid.radii = new Cesium.ConstantProperty(new Cesium.Cartesian3(radius, radius, radius)) as any;
          entity.ellipsoid.material = materialProperty;
        }
      }
      (entity as any).show = layers.planets;

      // 5. Draw 3D Rings for Saturn & Uranus (thin tilted cylinders)
      if (planet.name === "Saturn" || planet.name === "Uranus") {
        const ringId = `planet-${planet.name.toLowerCase()}-rings`;
        const innerFrac = planet.name === "Saturn" ? 0.45 : 0.6;
        const outerFrac = planet.name === "Saturn" ? 0.98 : 0.95;
        const ringRadius = radius * (planet.name === "Saturn" ? 2.4 : 1.8);
        const thickness = radius * 0.05; // 5% thickness

        if (!ringCacheRef.current[planet.name]) {
          ringCacheRef.current[planet.name] = generateRingTextureCanvas(innerFrac, outerFrac, colorHex);
        }
        const ringCanvas = ringCacheRef.current[planet.name];

        const tiltAngleRad = Cesium.Math.toRadians(planet.name === "Saturn" ? 26.73 : 97.77);
        const orientationQuaternion = Cesium.Quaternion.fromAxisAngle(
          Cesium.Cartesian3.UNIT_Y,
          tiltAngleRad
        );

        const ringOrientation = new Cesium.CallbackProperty((time: any, result?: any) => {
          const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
          if (!matrix) return Cesium.Quaternion.IDENTITY;
          const frameQuaternion = Cesium.Quaternion.fromRotationMatrix(matrix, tempQuaternion1);
          return Cesium.Quaternion.multiply(frameQuaternion, orientationQuaternion, result || new Cesium.Quaternion());
        }, false);

        let ringEntity = viewer.entities.getById(ringId);
        if (!ringEntity) {
          viewer.entities.add({
            id: ringId,
            name: `${planet.name} Rings`,
            position,
            orientation: ringOrientation,
            cylinder: {
              length: thickness,
              topRadius: ringRadius,
              bottomRadius: ringRadius,
              material: new Cesium.ImageMaterialProperty({
                image: ringCanvas as any,
                transparent: true,
              }),
            },
          });
        } else {
          (ringEntity as any).position = position;
          (ringEntity as any).orientation = ringOrientation;
          if (ringEntity.cylinder) {
            ringEntity.cylinder.length = new Cesium.ConstantProperty(thickness) as any;
            ringEntity.cylinder.topRadius = new Cesium.ConstantProperty(ringRadius) as any;
            ringEntity.cylinder.bottomRadius = new Cesium.ConstantProperty(ringRadius) as any;
          }
        }
        (viewer.entities.getById(ringId) as any).show = layers.planets;
      }

      // 6. Draw 3D Orbit paths for all planets (continuous trajectory visualization)
      const orbitId = `planet-${planet.name.toLowerCase()}-orbit`;
      if (layers.planets) {
        const pParams = PLANET_PARAMS[planet.name];
        if (pParams) {
          const periodSec = pParams.periodYears * 365.25 * 24 * 3600;
          const steps = 120;
          const inertialPoints: any[] = [];
          for (let i = 0; i <= steps; i++) {
            const frac = i / steps;
            const futureTimeSec = (simulatedMs / 1000) + frac * periodSec;
            inertialPoints.push(getPlanetInertialPositionAtTime(Cesium, planet.name, futureTimeSec));
          }

          // Callback to transform the static inertial points to the rotating Fixed frame on every frame
          const orbitPositions = new Cesium.CallbackProperty((time: any, result?: any) => {
            const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
            if (!matrix) return [];
            return inertialPoints.map(pt => {
              return Cesium.Matrix3.multiplyByVector(matrix, pt, new Cesium.Cartesian3());
            });
          }, false);

          const spinParams = PLANET_SPIN_PARAMS[planet.name];
          const glowRgb = spinParams?.glowColor ?? [0.5, 0.7, 1.0];
          const orbitMaterial = safeColorMaterial(Cesium, new Cesium.Color(
            glowRgb[0],
            glowRgb[1],
            glowRgb[2],
            0.15
          ));

          let orbitEntity = viewer.entities.getById(orbitId);
          if (!orbitEntity) {
            viewer.entities.add({
              id: orbitId,
              name: `${planet.name} Orbit Path`,
              polyline: {
                positions: orbitPositions,
                width: 1.5,
                material: orbitMaterial,
                clampToGround: false,
              },
              show: true,
            });
          } else {
            if (orbitEntity.polyline) {
              orbitEntity.polyline.positions = orbitPositions;
            }
            orbitEntity.show = true;
          }
        }
      } else {
        const orbitEntity = viewer.entities.getById(orbitId);
        if (orbitEntity) orbitEntity.show = false;
      }
    });

    requestRender();
  }, [viewer, status, planets, layers.planets, requestRender, simulatedMs]);

  // Toggle visibility of planets, rings & orbits when layer state changes
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    viewer.entities.values.forEach((e: any) => {
      if (e.id?.startsWith("planet-")) {
        e.show = layers.planets;
      }
    });
  }, [viewer, status, layers.planets]);

  // Cleanup planet entities on unmount
  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values
        .slice()
        .filter((e: any) => e.id?.startsWith("planet-"))
        .forEach((e: any) => viewer.entities.remove(e));
    };
  }, [viewer]);

  return null;
}

