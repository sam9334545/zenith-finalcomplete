export interface ConstellationStar {
  name: string;
  ra: number; // 0 to 360 degrees
  dec: number; // -90 to +90 degrees
  mag: number;
}

export interface Constellation {
  id: string;
  name: string;
  abbreviation: string;
  stars: ConstellationStar[];
  connections: number[][]; // indices pair: [star1Index, star2Index]
  brightestStar: string;
  visibilityScore: number;
  bestMonth: string;
  description: string;
}

const CONSTELLATIONS_DATA: Constellation[] = [
  {
    id: "orion",
    name: "Orion",
    abbreviation: "Ori",
    brightestStar: "Rigel",
    bestMonth: "January",
    description: "The Hunter, one of the most conspicuous and recognizable constellations in the night sky. It contains the famous Orion Nebula and Betelgeuse.",
    visibilityScore: 95,
    stars: [
      { name: "Betelgeuse", ra: 88.79, dec: 7.41, mag: 0.5 },
      { name: "Rigel", ra: 78.63, dec: -8.20, mag: 0.1 },
      { name: "Bellatrix", ra: 81.28, dec: 6.35, mag: 1.6 },
      { name: "Alnilam", ra: 84.05, dec: -1.20, mag: 1.7 },
      { name: "Alnitak", ra: 85.19, dec: -1.94, mag: 1.7 },
      { name: "Mintaka", ra: 83.00, dec: -0.30, mag: 2.2 },
      { name: "Saiph", ra: 86.93, dec: -9.67, mag: 2.1 },
      { name: "Meissa", ra: 83.78, dec: 9.93, mag: 3.4 },
    ],
    connections: [
      [0, 3], // Betelgeuse to Alnilam
      [2, 5], // Bellatrix to Mintaka
      [5, 4], // Mintaka to Alnitak
      [4, 3], // Alnitak to Alnilam
      [5, 1], // Mintaka to Rigel
      [4, 6], // Alnitak to Saiph
      [0, 7], // Betelgeuse to Meissa
      [2, 7], // Bellatrix to Meissa
    ]
  },
  {
    id: "ursa_major",
    name: "Ursa Major",
    abbreviation: "UMa",
    brightestStar: "Alioth",
    bestMonth: "April",
    description: "The Great Bear, containing the Big Dipper asterism which is widely used as a navigational pointer towards Polaris, the North Star.",
    visibilityScore: 85,
    stars: [
      { name: "Dubhe", ra: 165.93, dec: 61.75, mag: 1.8 },
      { name: "Merak", ra: 165.46, dec: 56.38, mag: 2.3 },
      { name: "Phecda", ra: 178.45, dec: 53.69, mag: 2.4 },
      { name: "Megrez", ra: 183.85, dec: 57.03, mag: 3.3 },
      { name: "Alioth", ra: 193.55, dec: 55.96, mag: 1.8 },
      { name: "Mizar", ra: 200.98, dec: 54.92, mag: 2.2 },
      { name: "Alkaid", ra: 206.88, dec: 49.31, mag: 1.9 },
    ],
    connections: [
      [0, 1], // Dubhe to Merak
      [1, 2], // Merak to Phecda
      [2, 3], // Phecda to Megrez
      [3, 0], // Megrez to Dubhe
      [3, 4], // Megrez to Alioth
      [4, 5], // Alioth to Mizar
      [5, 6], // Mizar to Alkaid
    ]
  },
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    abbreviation: "Cas",
    brightestStar: "Schedar",
    bestMonth: "November",
    description: "The Queen, easily recognizable by its distinct 'W' shape formed by its five brightest stars in the northern sky.",
    visibilityScore: 90,
    stars: [
      { name: "Schedar", ra: 9.83, dec: 56.54, mag: 2.2 },
      { name: "Caph", ra: 2.29, dec: 59.15, mag: 2.3 },
      { name: "Gamma Cas", ra: 14.17, dec: 60.72, mag: 2.2 },
      { name: "Ruchbah", ra: 20.22, dec: 60.23, mag: 2.7 },
      { name: "Segin", ra: 28.59, dec: 63.67, mag: 3.4 },
    ],
    connections: [
      [1, 0], // Caph to Schedar
      [0, 2], // Schedar to Gamma Cas
      [2, 3], // Gamma Cas to Ruchbah
      [3, 4], // Ruchbah to Segin
    ]
  },
  {
    id: "cygnus",
    name: "Cygnus",
    abbreviation: "Cyg",
    brightestStar: "Deneb",
    bestMonth: "September",
    description: "The Swan, also known as the Northern Cross. Deneb forms one corner of the famous Summer Triangle asterism.",
    visibilityScore: 80,
    stars: [
      { name: "Deneb", ra: 310.36, dec: 45.28, mag: 1.25 },
      { name: "Albireo", ra: 292.68, dec: 27.96, mag: 3.1 },
      { name: "Sadr", ra: 305.56, dec: 40.26, mag: 2.2 },
      { name: "Gienah", ra: 313.37, dec: 33.97, mag: 2.5 },
      { name: "Fawaris", ra: 296.86, dec: 40.11, mag: 2.9 },
    ],
    connections: [
      [0, 2], // Deneb to Sadr
      [2, 1], // Sadr to Albireo
      [2, 3], // Sadr to Gienah
      [2, 4], // Sadr to Fawaris
    ]
  },
  {
    id: "leo",
    name: "Leo",
    abbreviation: "Leo",
    brightestStar: "Regulus",
    bestMonth: "April",
    description: "The Lion, one of the earliest recognized constellations. Its distinctive sickle-shaped asterism represents the lion's mane.",
    visibilityScore: 75,
    stars: [
      { name: "Regulus", ra: 152.09, dec: 11.97, mag: 1.35 },
      { name: "Denebola", ra: 177.26, dec: 14.57, mag: 2.1 },
      { name: "Algieba", ra: 154.99, dec: 19.84, mag: 2.0 },
      { name: "Zosma", ra: 168.04, dec: 20.52, mag: 2.6 },
      { name: "Chertan", ra: 170.32, dec: 15.43, mag: 3.3 },
      { name: "Adhafera", ra: 151.78, dec: 25.85, mag: 3.4 },
    ],
    connections: [
      [0, 2], // Regulus to Algieba
      [2, 5], // Algieba to Adhafera
      [0, 4], // Regulus to Chertan
      [4, 3], // Chertan to Zosma
      [3, 1], // Zosma to Denebola
      [4, 1], // Chertan to Denebola
    ]
  }
];

export async function fetchConstellations(lat: number, lng: number): Promise<Constellation[]> {
  // Constellations are static but we adjust the visibility score based on location latitude
  // E.g., Ursa Major is north-sky, so it's less visible from the far south.
  return CONSTELLATIONS_DATA.map((constellation) => {
    // Calculate a realistic visibility score
    let score = constellation.visibilityScore;
    
    // Ursa Major and Cassiopeia are northern (positive Dec)
    if (constellation.id === "ursa_major" || constellation.id === "cassiopeia") {
      if (lat < -30) {
        score = Math.max(10, score - 60);
      } else if (lat < 0) {
        score = Math.max(30, score - 30);
      }
    }
    // Orion is equatorial, visible almost everywhere
    if (constellation.id === "orion") {
      score = Math.round(score - Math.abs(lat) * 0.1);
    }
    
    return {
      ...constellation,
      visibilityScore: Math.round(score),
    };
  });
}
