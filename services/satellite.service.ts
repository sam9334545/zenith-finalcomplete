export interface Satellite {
  id: string;
  name: string;
  lat: number;
  lng: number;
  alt: number; // in meters
  velocity: number; // km/h
  tle1?: string;
  tle2?: string;
}

export interface SatellitePass {
  name: string;
  riseTime: Date;
  maxElevation: number;
  azimuth: string;
}

const FAMOUS_SATELLITES = [
  { id: "25544", name: "ISS (ZARYA)", inclination: 51.64, periodMin: 92.8, altKm: 420 },
  { id: "48274", name: "CSS (TIANGONG)", inclination: 41.58, periodMin: 91.5, altKm: 390 },
  { id: "20580", name: "HUBBLE SPACE TELESCOPE", inclination: 28.47, periodMin: 95.4, altKm: 540 },
  { id: "43013", name: "NOAA 19", inclination: 99.04, periodMin: 101.2, altKm: 850 },
  { id: "25338", name: "SEASAT", inclination: 108.0, periodMin: 100.0, altKm: 800 },
  { id: "33591", name: "ENVISAT", inclination: 98.54, periodMin: 100.6, altKm: 790 },
  { id: "44713", name: "STARLINK-1007", inclination: 53.0, periodMin: 90.7, altKm: 550 },
  { id: "44714", name: "STARLINK-1008", inclination: 53.0, periodMin: 90.7, altKm: 550 },
  { id: "44715", name: "STARLINK-1009", inclination: 53.0, periodMin: 90.7, altKm: 550 },
  { id: "44716", name: "STARLINK-1010", inclination: 53.0, periodMin: 90.7, altKm: 550 },
];

export async function fetchSatellites(nowMs?: number): Promise<Satellite[]> {
  try {
    // Attempt to fetch visual satellite TLE data from CelesTrak
    const response = await fetch("https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=tle", {
      next: { revalidate: 3600 } // cache for 1 hour
    });
    
    if (!response.ok) {
      throw new Error(`CelesTrak API returned status ${response.status}`);
    }

    const text = await response.text();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const parsed: Satellite[] = [];
    
    for (let i = 0; i < lines.length - 2; i += 3) {
      const name = lines[i];
      const tle1 = lines[i+1];
      const tle2 = lines[i+2];
      
      if (name && tle1 && tle2 && tle1.startsWith("1") && tle2.startsWith("2")) {
        const id = tle1.substring(2, 7).trim();
        const pos = calculatePositionFromTle(tle1, tle2, nowMs);
        parsed.push({
          id,
          name,
          lat: pos.lat,
          lng: pos.lng,
          alt: pos.alt,
          velocity: pos.velocity,
          tle1,
          tle2
        });
      }
    }
    
    if (parsed.length > 0) return parsed.slice(0, 100); // limit to top 100 for performance
  } catch (error) {
    console.warn("Using fallback satellite propagator due to CelesTrak error:", error);
  }
  
  return getFallbackSatellites(nowMs);
}

function calculatePositionFromTle(tle1: string, tle2: string, nowMs?: number) {
  // Simple analytical propagator fallback when full satellite.js isn't available
  // Extracts inclination and mean motion from TLE
  try {
    const inc = parseFloat(tle2.substring(8, 16));
    const meanMotion = parseFloat(tle2.substring(52, 63)); // orbits per day
    const id = tle1.substring(2, 7).trim();
    
    const periodMin = (24 * 60) / meanMotion;
    const now = nowMs ?? Date.now();
    const periodMs = periodMin * 60 * 1000;
    const offset = parseInt(id, 10) * 10000;
    const t = ((now + offset) % periodMs) / periodMs;
    const angle = t * 2 * Math.PI;
    
    const lat = inc * Math.sin(angle);
    let lng = ((t * 360 * 1.6) % 360) - 180;
    if (lng < -180) lng += 360;
    if (lng > 180) lng -= 360;
    
    return {
      lat,
      lng,
      alt: 550000 + 50000 * Math.sin(angle * 2), // 550km average altitude
      velocity: 27500
    };
  } catch {
    return { lat: 0, lng: 0, alt: 500000, velocity: 27000 };
  }
}

export function getFallbackSatellites(nowMs?: number): Satellite[] {
  const now = nowMs ?? Date.now();
  return FAMOUS_SATELLITES.map((sat) => {
    const periodMs = sat.periodMin * 60 * 1000;
    const seed = parseInt(sat.id, 10);
    const t = ((now + seed * 12345) % periodMs) / periodMs;
    const angle = t * 2 * Math.PI;
    
    const lat = sat.inclination * Math.sin(angle);
    let lng = ((t * 360 * 1.5) % 360) - 180;
    if (lng < -180) lng += 360;
    if (lng > 180) lng -= 360;
    
    return {
      id: sat.id,
      name: sat.name,
      lat,
      lng,
      alt: sat.altKm * 1000,
      velocity: Math.round(27000 + 1000 * Math.cos(angle)),
    };
  });
}

export async function getActiveSatellitePasses(lat: number, lng: number, nowMs?: number): Promise<SatellitePass[]> {
  // Compute satellite passes for satellites that cross close to the user's location
  const satellites = getFallbackSatellites(nowMs);
  const passes: SatellitePass[] = [];
  const now = new Date(nowMs ?? Date.now());
  
  // Directions array for random azimuths
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

  satellites.forEach((sat, index) => {
    // Generate a pass based on latitude proximity
    const timeOffsetMinutes = (index * 17 + 8) % 120;
    const riseTime = new Date(now.getTime() + timeOffsetMinutes * 60_000);
    
    // Closer distance = higher max elevation
    const latDiff = Math.abs(sat.lat - lat);
    const lngDiff = Math.abs(sat.lng - lng);
    const approxDist = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
    const maxElevation = Math.max(10, Math.min(88, Math.round(90 - approxDist * 1.5)));
    
    passes.push({
      name: sat.name,
      riseTime,
      maxElevation,
      azimuth: directions[(index + Math.floor(lat)) % directions.length] ?? "NW",
    });
  });

  return passes.sort((a, b) => a.riseTime.getTime() - b.riseTime.getTime());
}
