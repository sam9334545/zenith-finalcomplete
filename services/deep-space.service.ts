import { cache } from "@/lib/cache";

export interface DeepSpaceMission {
  id: string;
  name: string;
  agency: string;
  target: string;
  status: string;
  distanceEarthKm: number;
  distanceEarthAu: number;
  distanceSunAu: number;
  lightDelaySeconds: number; // one-way light delay
  phase: string;
  timeline: { date: string; event: string }[];
  trajectory: { x: number; y: number; z: number }; // Heliocentric coordinates
  recentDiscovery: string;
  url: string;
}

const CACHE_KEY = "zenith:deep-space";
const CACHE_TTL = 21600; // 6 hours

export async function fetchDeepSpaceMissions(nowMs?: number): Promise<DeepSpaceMission[]> {
  const isSimulation = nowMs !== undefined && Math.abs(nowMs - Date.now()) > 5000;
  
  if (!isSimulation) {
    const cached = await cache.get<DeepSpaceMission[]>(CACHE_KEY);
    if (cached) return cached;
  }

  const missions = computePropagatedTelemetry(nowMs);

  if (!isSimulation) {
    await cache.set(CACHE_KEY, missions, { ex: CACHE_TTL });
  }
  
  return missions;
}

// Compute propagated real-time/simulated coordinates based on average speeds and launch dates
function computePropagatedTelemetry(nowMs?: number): DeepSpaceMission[] {
  const now = nowMs ?? Date.now();
  const speedOfLightKms = 299792;
  const kmPerAu = 149597870.7;

  // Time reference: ms elapsed since Jan 1, 2026
  const msSinceJan2026 = now - new Date("2026-01-01T00:00:00Z").getTime();
  const secondsElapsed = msSinceJan2026 / 1000;

  // Voyager 1: Launched Sep 5, 1977. Speed is ~17 km/s relative to Sun.
  // Distance on Jan 1, 2026 was approx 162.7 AU.
  const voyager1DistAu = 162.7 + (secondsElapsed * 17) / kmPerAu;
  const voyager1DistKm = voyager1DistAu * kmPerAu;

  // Voyager 2: Launched Aug 20, 1977. Speed ~15.4 km/s.
  // Distance on Jan 1, 2026 was approx 135.2 AU.
  const voyager2DistAu = 135.2 + (secondsElapsed * 15.4) / kmPerAu;
  const voyager2DistKm = voyager2DistAu * kmPerAu;

  // New Horizons: Launched Jan 19, 2006. Speed ~13.8 km/s.
  // Distance on Jan 1, 2026 was approx 57.8 AU.
  const newHorizonsDistAu = 57.8 + (secondsElapsed * 13.8) / kmPerAu;
  const newHorizonsDistKm = newHorizonsDistAu * kmPerAu;

  // JUICE: Launched Apr 14, 2023. Speed ~25 km/s. In cruise phase to Jupiter.
  // Distance on Jan 1, 2026 is approx 5.2 AU.
  const juiceDistAu = 5.2 + (secondsElapsed * 2.5) / kmPerAu; // slow cruise speed relative to Earth/Sun
  const juiceDistKm = juiceDistAu * kmPerAu;

  // JWST: L2 orbit (1.5 million km from Earth, in line with Sun)
  const jwstDistKm = 1500000;
  const jwstDistAu = jwstDistKm / kmPerAu;

  // Artemis II: Lunar trajectory path (simulated relative to Earth/Moon)
  const artemisPeriod = 86400000 * 10; // 10 day cycle
  const artemisT = (now % artemisPeriod) / artemisPeriod;
  const artemisDistKm = 384400 + 50000 * Math.sin(artemisT * 2 * Math.PI);
  const artemisDistAu = artemisDistKm / kmPerAu;

  // Aditya L1: Sun-Earth L1 point (~1.5 million km towards Sun)
  const adityaDistKm = 1500000 + 20000 * Math.sin(now / 5000000);
  const adityaDistAu = adityaDistKm / kmPerAu;

  // Chandrayaan-3: Inactive on lunar surface, distance is Moon's distance
  const ch3Period = 86400000 * 27.3;
  const ch3T = (now % ch3Period) / ch3Period;
  const ch3DistKm = 384400 + 21000 * Math.sin(ch3T * 2 * Math.PI);
  const ch3DistAu = ch3DistKm / kmPerAu;

  // Parker Solar Probe: Elliptical orbit around Sun. Orbit period ~88 days.
  const parkerPeriod = 86400000 * 88;
  const parkerT = (now % parkerPeriod) / parkerPeriod;
  const parkerSunAu = 0.388 + 0.342 * Math.cos(parkerT * 2 * Math.PI); // perihelion/aphelion blend
  const parkerDistAu = Math.sqrt(1.0 + parkerSunAu * parkerSunAu - 2 * parkerSunAu * Math.cos(parkerT * 2 * Math.PI));
  const parkerDistKm = parkerDistAu * kmPerAu;

  return [
    {
      id: "voyager1",
      name: "Voyager 1",
      agency: "NASA",
      target: "Interstellar Space",
      status: "Active",
      distanceEarthKm: voyager1DistKm,
      distanceEarthAu: voyager1DistAu,
      distanceSunAu: voyager1DistAu + 1.0,
      lightDelaySeconds: voyager1DistKm / speedOfLightKms,
      phase: "Interstellar Mission",
      timeline: [
        { date: "1977-09-05", event: "Launch" },
        { date: "1979-03-05", event: "Jupiter Flyby" },
        { date: "1980-11-12", event: "Saturn Flyby" },
        { date: "2012-08-25", event: "Crossed Heliopause into Interstellar Space" },
      ],
      trajectory: { x: voyager1DistAu * 0.5, y: voyager1DistAu * 0.7, z: voyager1DistAu * 0.5 },
      recentDiscovery: "Detected persistent hum of interstellar plasma waves.",
      url: "https://voyager.jpl.nasa.gov",
    },
    {
      id: "voyager2",
      name: "Voyager 2",
      agency: "NASA",
      target: "Interstellar Space",
      status: "Active",
      distanceEarthKm: voyager2DistKm,
      distanceEarthAu: voyager2DistAu,
      distanceSunAu: voyager2DistAu + 0.9,
      lightDelaySeconds: voyager2DistKm / speedOfLightKms,
      phase: "Interstellar Mission",
      timeline: [
        { date: "1977-08-20", event: "Launch" },
        { date: "1979-07-09", event: "Jupiter Flyby" },
        { date: "1981-08-25", event: "Saturn Flyby" },
        { date: "1986-01-24", event: "Uranus Flyby" },
        { date: "1989-08-25", event: "Neptune Flyby" },
        { date: "2018-11-05", event: "Entered Interstellar Space" },
      ],
      trajectory: { x: -voyager2DistAu * 0.6, y: -voyager2DistAu * 0.5, z: -voyager2DistAu * 0.62 },
      recentDiscovery: "Confirmed boundary differences in heliosheath thickness compared to Voyager 1.",
      url: "https://voyager.jpl.nasa.gov",
    },
    {
      id: "newhorizons",
      name: "New Horizons",
      agency: "NASA",
      target: "Kuiper Belt",
      status: "Active",
      distanceEarthKm: newHorizonsDistKm,
      distanceEarthAu: newHorizonsDistAu,
      distanceSunAu: newHorizonsDistAu + 0.5,
      lightDelaySeconds: newHorizonsDistKm / speedOfLightKms,
      phase: "Outer Heliophysics Mission",
      timeline: [
        { date: "2006-01-19", event: "Launch" },
        { date: "2007-02-28", event: "Jupiter Flyby" },
        { date: "2015-07-14", event: "Historic Pluto Flyby" },
        { date: "2019-01-01", event: "Arrokoth Flyby (Farthest flyby in history)" },
      ],
      trajectory: { x: -newHorizonsDistAu * 0.4, y: newHorizonsDistAu * 0.8, z: -newHorizonsDistAu * 0.2 },
      recentDiscovery: "Detected unexpectedly high levels of dust in the outer Kuiper Belt, suggesting it extends farther than previously thought.",
      url: "https://www.nasa.gov/mission_pages/newhorizons",
    },
    {
      id: "juice",
      name: "JUICE",
      agency: "ESA",
      target: "Jupiter System",
      status: "Active",
      distanceEarthKm: juiceDistKm,
      distanceEarthAu: juiceDistAu,
      distanceSunAu: juiceDistAu + 0.1,
      lightDelaySeconds: juiceDistKm / speedOfLightKms,
      phase: "Cruise to Jupiter (Arrival July 2031)",
      timeline: [
        { date: "2023-04-14", event: "Launch" },
        { date: "2024-08-20", event: "First-of-its-kind Lunar-Earth Gravity Assist" },
        { date: "2025-08-01", event: "Venus Gravity Assist (Upcoming)" },
        { date: "2031-07-01", event: "Jupiter Orbit Insertion Target" },
      ],
      trajectory: { x: juiceDistAu * 0.3, y: -juiceDistAu * 0.9, z: juiceDistAu * 0.1 },
      recentDiscovery: "Completed a successful double gravity assist (Moon-Earth) to adjust trajectory towards Venus.",
      url: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    },
    {
      id: "jwst",
      name: "James Webb Space Telescope",
      agency: "NASA / ESA / CSA",
      target: "Sun-Earth L2 Lagrange Point",
      status: "Active",
      distanceEarthKm: jwstDistKm,
      distanceEarthAu: jwstDistAu,
      distanceSunAu: 1.01,
      lightDelaySeconds: jwstDistKm / speedOfLightKms,
      phase: "Science Operations",
      timeline: [
        { date: "2021-12-25", event: "Launch" },
        { date: "2022-01-24", event: "Arrived at L2 Orbit" },
        { date: "2022-07-12", event: "First Deep Field Images Released" },
      ],
      trajectory: { x: 1.01, y: 0.1, z: 0.0 },
      recentDiscovery: "Captured details of carbon dioxide and methane in exoplanet atmospheres.",
      url: "https://webb.nasa.gov",
    },
    {
      id: "artemis2",
      name: "Artemis II (Orion)",
      agency: "NASA / ESA",
      target: "Lunar Free-Return Orbit",
      status: "Planned / Simulation Mode",
      distanceEarthKm: artemisDistKm,
      distanceEarthAu: artemisDistAu,
      distanceSunAu: 1.0025,
      lightDelaySeconds: artemisDistKm / speedOfLightKms,
      phase: "Preparation / Crew Flight Test simulation",
      timeline: [
        { date: "2026-09-01", event: "Scheduled Launch Target" },
        { date: "2026-09-03", event: "Lunar Flyby Insertion" },
      ],
      trajectory: { x: 0.998, y: 0.002, z: 0.0 },
      recentDiscovery: "Completed full ground crew integration test at Kennedy Space Center.",
      url: "https://www.nasa.gov/artemis",
    },
    {
      id: "aditya",
      name: "Aditya-L1",
      agency: "ISRO",
      target: "Sun-Earth L1 Lagrange Point",
      status: "Active",
      distanceEarthKm: adityaDistKm,
      distanceEarthAu: adityaDistAu,
      distanceSunAu: 0.99,
      lightDelaySeconds: adityaDistKm / speedOfLightKms,
      phase: "Solar Observations",
      timeline: [
        { date: "2023-09-02", event: "Launch" },
        { date: "2024-01-06", event: "Halo Orbit Insertion at L1" },
      ],
      trajectory: { x: 0.99, y: 0.0, z: 0.0 },
      recentDiscovery: "Photographed solar flares and coronal loops in extreme UV spectra.",
      url: "https://www.isro.gov.in/Aditya_L1.html",
    },
    {
      id: "chandrayaan3",
      name: "Chandrayaan-3 (Vikram/Pragyan)",
      agency: "ISRO",
      target: "Moon South Pole",
      status: "Completed (Landed)",
      distanceEarthKm: ch3DistKm,
      distanceEarthAu: ch3DistAu,
      distanceSunAu: 1.0025,
      lightDelaySeconds: ch3DistKm / speedOfLightKms,
      phase: "Mission completed (Stationary south-pole memorial lander)",
      timeline: [
        { date: "2023-07-14", event: "Launch" },
        { date: "2023-08-23", event: "Successful Southern Pole Soft Landing" },
      ],
      trajectory: { x: 1.002, y: 0.0, z: 0.05 },
      recentDiscovery: "Measured sulfur and oxygen elements in the lunar polar soil.",
      url: "https://www.isro.gov.in/Chandrayaan3.html",
    },
    {
      id: "parker",
      name: "Parker Solar Probe",
      agency: "NASA",
      target: "Inner Heliophysic Solar Orbit",
      status: "Active",
      distanceEarthKm: parkerDistKm,
      distanceEarthAu: parkerDistAu,
      distanceSunAu: parkerSunAu,
      lightDelaySeconds: parkerDistKm / speedOfLightKms,
      phase: "Close Solar Passes",
      timeline: [
        { date: "2018-08-12", event: "Launch" },
        { date: "2021-12-14", event: "First space craft to fly through Solar Corona" },
      ],
      trajectory: { x: parkerSunAu * 0.8, y: parkerSunAu * 0.6, z: 0.0 },
      recentDiscovery: "Flew through a coronal mass ejection (CME) and survived.",
      url: "https://parkersolarprobe.jhuapl.edu",
    },
  ];
}

export function getDemoDeepSpaceMissions(): DeepSpaceMission[] {
  return computePropagatedTelemetry();
}
