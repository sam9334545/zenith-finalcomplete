export interface SpaceMission {
  name: string;
  target: string;
  distanceAu: number;
  speedKmh: number;
  oneWayLightTimeHours: number;
  status: string;
  launchDate: string;
  description: string;
  recentMilestone: string;
}

export const DEEP_SPACE_MISSIONS: SpaceMission[] = [
  {
    name: "Voyager 1",
    target: "Interstellar Space",
    distanceAu: 162.8,
    speedKmh: 61146,
    oneWayLightTimeHours: 22.56,
    status: "Active - Exploring Interstellar Medium",
    launchDate: "Sept 5, 1977",
    description: "The farthest human-made object from Earth. Voyager 1 crossed the heliopause in 2012 and continues to transmit data from interstellar space.",
    recentMilestone: "Successfully switched to fallback thrusters to maintain communications alignment.",
  },
  {
    name: "Voyager 2",
    target: "Interstellar Space",
    distanceAu: 135.2,
    speedKmh: 55347,
    oneWayLightTimeHours: 18.74,
    status: "Active - Interstellar Exploration",
    launchDate: "Aug 20, 1977",
    description: "The only spacecraft to visit both Uranus and Neptune. Currently traveling through interstellar space south of the ecliptic plane.",
    recentMilestone: "Instrument power state optimized to continue operations through 2026.",
  },
  {
    name: "New Horizons",
    target: "Kuiper Belt",
    distanceAu: 58.4,
    speedKmh: 50760,
    oneWayLightTimeHours: 8.09,
    status: "Active - Outer Solar System Cruise",
    launchDate: "Jan 19, 2006",
    description: "Famous for its historic flyby of Pluto in 2015 and Arrokoth in 2019. It is currently measuring Kuiper Belt dust and plasma.",
    recentMilestone: "Initiated deep space telescope observations of outer planets from a unique angle.",
  },
  {
    name: "James Webb Space Telescope (JWST)",
    target: "Sun-Earth L2 Lagrange Point",
    distanceAu: 0.0102, // 1.5 million km
    speedKmh: 720, // relative to orbit
    oneWayLightTimeHours: 0.00139, // ~5 seconds
    status: "Active - Science Operations",
    launchDate: "Dec 25, 2021",
    description: "NASA's premier infrared observatory. Stationed at Lagrange Point L2, it images the earliest galaxies and probes exoplanet atmospheres.",
    recentMilestone: "Captured water vapor details in the rocky exoplanet zone of a nearby protostar.",
  },
  {
    name: "Parker Solar Probe",
    target: "Sun (Corona)",
    distanceAu: 0.85, // varies rapidly during perihelion
    speedKmh: 692000, // peak perihelion speed
    oneWayLightTimeHours: 0.118, // ~7 minutes
    status: "Active - Solar Perihelion Cruise",
    launchDate: "Aug 12, 2018",
    description: "Designed to touch the Sun, traveling through the outermost atmosphere (corona) to solve the mystery of coronal heating.",
    recentMilestone: "Completed its closest solar pass, surviving temperatures over 1,400°C.",
  }
];
