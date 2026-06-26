export interface Observatory {
  name: string;
  abbreviation: string;
  lat: number;
  lng: number;
  altitudeM: number;
  type: string;
  apertureM: number;
  wavelength: string;
  operator: string;
  recentDiscovery: string;
  description: string;
  imageUrl?: string;
}

export const OBSERVATORIES: Observatory[] = [
  {
    name: "Keck Observatory",
    abbreviation: "Keck",
    lat: 19.82596,
    lng: -155.47477,
    altitudeM: 4145,
    type: "Optical/Infrared (Ground)",
    apertureM: 10.0,
    wavelength: "Visible to Near-Infrared",
    operator: "Caltech / University of California",
    recentDiscovery: "Discovered an ultra-rare metal-poor star in the Milky Way halo.",
    description: "Located on Mauna Kea in Hawaii, Keck consists of twin 10-meter telescopes featuring revolutionary segment primary mirrors.",
  },
  {
    name: "Very Large Telescope (VLT)",
    abbreviation: "VLT",
    lat: -24.6275,
    lng: -70.4044,
    altitudeM: 2635,
    type: "Optical/Infrared (Ground)",
    apertureM: 8.2,
    wavelength: "Visible to Mid-Infrared",
    operator: "European Southern Observatory (ESO)",
    recentDiscovery: "Mapped the motion of stars orbiting the supermassive black hole Sagittarius A*.",
    description: "Located in the Atacama Desert in Chile, VLT consists of four Unit Telescopes that can work together as a giant interferometer.",
  },
  {
    name: "Atacama Large Millimeter Array (ALMA)",
    abbreviation: "ALMA",
    lat: -23.0292,
    lng: -67.7551,
    altitudeM: 5050,
    type: "Radio/Submillimeter (Ground)",
    apertureM: 12.0,
    wavelength: "Millimeter and Submillimeter",
    operator: "ESO / NSF / NINS",
    recentDiscovery: "Captured a high-resolution image of a protoplanetary disk showing planet formation rings.",
    description: "An astronomical interferometer of 66 radio telescopes in the Atacama Desert, observing structures in the cold, early universe.",
  },
  {
    name: "Hubble Space Telescope",
    abbreviation: "HST",
    lat: 28.5,
    lng: -80.6,
    altitudeM: 535000,
    type: "Optical/UV/IR (Space)",
    apertureM: 2.4,
    wavelength: "Ultraviolet, Visible, Near-Infrared",
    operator: "NASA / ESA",
    recentDiscovery: "Measured the size of the nearest Earth-sized exoplanet, LTT 1445Ac.",
    description: "Launched in 1990, Hubble is one of the most famous telescopes in history, providing iconic deep space images from Low Earth Orbit.",
  },
  {
    name: "Green Bank Observatory",
    abbreviation: "GBT",
    lat: 38.4331,
    lng: -79.8398,
    altitudeM: 825,
    type: "Radio (Ground)",
    apertureM: 100.0,
    wavelength: "Radio frequencies (3 mm to 90 cm)",
    operator: "Associated Universities, Inc.",
    recentDiscovery: "Detected nano-gravitational waves through precise pulsar timing arrays.",
    description: "Located in West Virginia, USA, the Green Bank Telescope is the world's largest fully steerable radio telescope.",
  }
];
