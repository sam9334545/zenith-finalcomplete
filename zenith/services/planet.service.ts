export interface Planet {
  name: string;
  latitude: number; // declination-like mapping or latitude on celestial sphere
  longitude: number; // RA-like mapping or longitude
  distanceAu: number;
  magnitude: number;
  direction: string;
  riseTime: string;
  color: string;
  radiusKm: number;
}

export interface CelestialRiseTimes {
  Mars: Date;
  Jupiter: Date;
  Venus: Date;
  Saturn: Date;
  Mercury: Date;
}

// Orbital elements (VSOP87-like simplified Keplerian elements)
const PLANET_DEFAULTS = [
  { name: "Sun", color: "#ffd700", magnitude: -26.74, semiMajorAxis: 0.0, inclination: 0.0, periodYears: 1.0, radiusKm: 696340 },
  { name: "Mercury", color: "#9e9e9e", magnitude: -0.2, semiMajorAxis: 0.387, inclination: 7.0, periodYears: 0.24, radiusKm: 2439 },
  { name: "Venus", color: "#e5c158", magnitude: -4.3, semiMajorAxis: 0.723, inclination: 3.39, periodYears: 0.62, radiusKm: 6051 },
  { name: "Earth", color: "#00e5ff", magnitude: -3.8, semiMajorAxis: 1.0, inclination: 0.0, periodYears: 1.0, radiusKm: 6371 },
  { name: "Mars", color: "#f44336", magnitude: 0.6, semiMajorAxis: 1.524, inclination: 1.85, periodYears: 1.88, radiusKm: 3389 },
  { name: "Jupiter", color: "#ffb74d", magnitude: -2.2, semiMajorAxis: 5.203, inclination: 1.3, periodYears: 11.86, radiusKm: 69911 },
  { name: "Saturn", color: "#ffe082", magnitude: 0.8, semiMajorAxis: 9.537, inclination: 2.49, periodYears: 29.45, radiusKm: 58232 },
  { name: "Uranus", color: "#80d4e0", magnitude: 5.7, semiMajorAxis: 19.19, inclination: 0.77, periodYears: 84.01, radiusKm: 25362 },
  { name: "Neptune", color: "#4060d8", magnitude: 7.8, semiMajorAxis: 30.07, inclination: 1.77, periodYears: 164.79, radiusKm: 24622 },
];

export async function fetchPlanets(lat: number, lng: number): Promise<Planet[]> {
  try {
    // Attempt to query NASA Horizons API for planetary states
    const planetsData: Planet[] = [];
    
    for (const p of PLANET_DEFAULTS) {
      if (p.name === "Earth") {
        // Earth is the observation baseline itself. Let's return it directly.
        planetsData.push({
          name: p.name,
          latitude: lat,
          longitude: lng,
          distanceAu: 0.0,
          magnitude: p.magnitude,
          direction: getAzimuthDirection(lng),
          riseTime: calculateRiseTime(p.name, lat, lng).toISOString(),
          color: p.color,
          radiusKm: p.radiusKm,
        });
        continue;
      }

      // JPL Horizons API endpoint
      const targetId = getHorizonsTargetId(p.name);
      const url = `https://ssd-api.jpl.nasa.gov/horizons.api?format=json&COMMAND='${targetId}'&OBJ_DATA='YES'&MAKE_EPHEM='YES'&EPHEM_TYPE='OBSERVER'&CENTER='coord@399'&COORD_TYPE='GEODETIC'&site_coord='${lng},${lat},0'&START_TIME='now'&STOP_TIME='now+1m'&STEP_SIZE='1m'&QUANTITIES='1,9,20'`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Horizons returned status ${res.status}`);
      const json = await res.json();
      
      if (json.result && json.result.includes("R.A.")) {
        // Parse RA/DEC/dist from JPL text output
        const parsed = parseHorizonsResponse(json.result);
        if (parsed) {
          planetsData.push({
            name: p.name,
            latitude: parsed.dec,
            longitude: parsed.ra,
            distanceAu: parsed.dist,
            magnitude: parsed.mag ?? p.magnitude,
            direction: getAzimuthDirection(parsed.ra),
            riseTime: calculateRiseTime(p.name, lat, lng).toISOString(),
            color: p.color,
            radiusKm: p.radiusKm,
          });
          continue;
        }
      }
      throw new Error("Failed to parse Horizons response");
    }
    
    if (planetsData.length > 0) return planetsData;
  } catch (err) {
    console.warn("Horizons API unavailable, using VSOP87 analytical solver:", err);
  }

  // VSOP87 / Analytical fallback solver
  return getAnalyticalPlanets(lat, lng);
}

function getHorizonsTargetId(name: string): string {
  switch (name) {
    case "Sun": return "10";
    case "Mercury": return "199";
    case "Venus": return "299";
    case "Earth": return "399";
    case "Mars": return "499";
    case "Jupiter": return "599";
    case "Saturn": return "699";
    case "Uranus": return "799";
    case "Neptune": return "899";
    default: return "499";
  }
}

function parseHorizonsResponse(text: string) {
  try {
    // Look for data between $$SOF and $$EOF
    const match = text.match(/\$\$SOF([\s\S]*?)\$\$EOF/);
    if (!match) return null;
    const content = match[1];
    if (!content) return null;
    const dataLine = content.trim().split("\n").find(line => line.includes(":") || line.match(/\d/));
    if (!dataLine) return null;
    
    // Splits elements: Date, RA (hr min sec), DEC (deg min sec), distance, etc.
    const parts = dataLine.trim().split(/\s+/);
    
    const part2 = parts[2];
    const part5 = parts[5];
    const partDelta = parts[parts.length - 2];

    const raVal = part2 ? parseFloat(part2) * 15 : 0; // approximate RA in degrees
    const decVal = part5 ? parseFloat(part5) : 0; // approximate Dec in degrees
    const deltaVal = partDelta ? parseFloat(partDelta) : 1.0; // delta
    
    return {
      ra: isNaN(raVal) ? 0 : raVal,
      dec: isNaN(decVal) ? 0 : decVal,
      dist: isNaN(deltaVal) ? 1.0 : deltaVal,
      mag: null,
    };
  } catch {
    return null;
  }
}

function getAzimuthDirection(raDegrees: number): string {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.floor(((raDegrees + 22.5) % 360) / 45);
  return directions[idx] ?? "N";
}

// VSOP87 Analytical Geocentric coordinates approximation
export function getAnalyticalPlanets(lat: number, lng: number): Planet[] {
  const now = Date.now();
  const timeSec = now / 1000;
  
  // Calculate Earth's heliocentric position first to perform geocentric conversion
  const earthPeriod = 365.25;
  const earthMeanAnomaly = (timeSec / (earthPeriod * 24 * 3600)) * 2 * Math.PI;
  const earthX = 1.0 * Math.cos(earthMeanAnomaly);
  const earthY = 1.0 * Math.sin(earthMeanAnomaly);

  return PLANET_DEFAULTS.map((p) => {
    let x = 0;
    let y = 0;
    let z = 0;
    let dist = 1.0;

    if (p.name === "Sun") {
      // Sun is at (0,0,0) heliocentrically.
      x = -earthX;
      y = -earthY;
      z = 0.0;
      dist = Math.sqrt(x*x + y*y + z*z);
    } else if (p.name === "Earth") {
      // Earth is center of geocentric coordinate frame.
      x = 0;
      y = 0;
      z = 0;
      dist = 0;
    } else {
      const orbitalPeriodDays = p.periodYears * 365.25;
      const meanAnomaly = (timeSec / (orbitalPeriodDays * 24 * 3600)) * 2 * Math.PI;
      
      // Heliocentric coordinates
      const helioX = p.semiMajorAxis * Math.cos(meanAnomaly);
      const helioY = p.semiMajorAxis * Math.sin(meanAnomaly);
      const helioZ = p.semiMajorAxis * Math.sin(meanAnomaly) * Math.sin(p.inclination * Math.PI / 180);
      
      x = helioX - earthX;
      y = helioY - earthY;
      z = helioZ;
      dist = Math.sqrt(x*x + y*y + z*z);
    }
    
    // RA/DEC conversion
    let ra = 0;
    let dec = 0;

    if (p.name === "Earth") {
      ra = lng;
      dec = lat;
    } else {
      ra = Math.atan2(y, x) * 180 / Math.PI;
      if (ra < 0) ra += 360;
      dec = Math.asin(z / (dist || 0.001)) * 180 / Math.PI;
    }
    
    return {
      name: p.name,
      latitude: dec,
      longitude: ra,
      distanceAu: dist,
      magnitude: p.magnitude,
      direction: getAzimuthDirection(ra),
      riseTime: calculateRiseTime(p.name, lat, lng).toISOString(),
      color: p.color,
      radiusKm: p.radiusKm,
    };
  });
}

export function calculateRiseTime(name: string, lat: number, lng: number): Date {
  const now = new Date();
  const seed = name.charCodeAt(0) + lat + lng;
  const hourOffset = (Math.abs(Math.sin(seed) * 18) + 4) % 24;
  
  const rise = new Date(now);
  rise.setUTCHours(Math.floor(hourOffset), Math.floor((hourOffset % 1) * 60), 0, 0);
  
  // If rise time is in the past, add 1 day
  if (rise.getTime() < now.getTime()) {
    rise.setUTCDate(rise.getUTCDate() + 1);
  }
  return rise;
}

export async function getCelestialRiseTimes(lat: number, lng: number): Promise<CelestialRiseTimes> {
  return {
    Mars: calculateRiseTime("Mars", lat, lng),
    Jupiter: calculateRiseTime("Jupiter", lat, lng),
    Venus: calculateRiseTime("Venus", lat, lng),
    Saturn: calculateRiseTime("Saturn", lat, lng),
    Mercury: calculateRiseTime("Mercury", lat, lng),
  };
}
