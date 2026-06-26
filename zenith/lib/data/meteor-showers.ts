export interface MeteorShower {
  name: string;
  peakDate: string;
  activityPeriod: string;
  zhr: number; // Zenithal Hourly Rate
  parentBody: string;
  speedKmS: number;
  description: string;
}

export const METEOR_SHOWERS: MeteorShower[] = [
  {
    name: "Quadrantids",
    peakDate: "Jan 3",
    activityPeriod: "Dec 28 – Jan 12",
    zhr: 120,
    parentBody: "Asteroid 2003 EH1",
    speedKmS: 41,
    description: "One of the most active meteor showers of the year, known for producing bright blue fireball meteors.",
  },
  {
    name: "Lyrids",
    peakDate: "Apr 22",
    activityPeriod: "Apr 14 – Apr 30",
    zhr: 18,
    parentBody: "Comet C/1861 G1 (Thatcher)",
    speedKmS: 49,
    description: "One of the oldest known meteor showers, observed for over 2,700 years. Known for rare, unexpected surges.",
  },
  {
    name: "Eta Aquarids",
    peakDate: "May 5",
    activityPeriod: "Apr 19 – May 28",
    zhr: 50,
    parentBody: "Halley's Comet (1P/Halley)",
    speedKmS: 66,
    description: "Fast meteors that often leave glowing trains. Best viewed from the southern hemisphere.",
  },
  {
    name: "Perseids",
    peakDate: "Aug 12",
    activityPeriod: "Jul 17 – Aug 24",
    zhr: 100,
    parentBody: "Comet Swift-Tuttle (109P/Swift-Tuttle)",
    speedKmS: 59,
    description: "The most popular meteor shower of the summer, renowned for generating bright, fast fireballs under warm skies.",
  },
  {
    name: "Orionids",
    peakDate: "Oct 21",
    activityPeriod: "Oct 2 – Nov 7",
    zhr: 20,
    parentBody: "Halley's Comet (1P/Halley)",
    speedKmS: 66,
    description: "Fast-moving meteors that radiant from the constellation Orion, leaving lingering ionized gas trails.",
  },
  {
    name: "Leonids",
    peakDate: "Nov 17",
    activityPeriod: "Nov 6 – Nov 30",
    zhr: 15,
    parentBody: "Comet Tempel-Tuttle (55P/Tempel-Tuttle)",
    speedKmS: 71,
    description: "Leonids are famous for producing meteor storms (thousands per hour) roughly every 33 years.",
  },
  {
    name: "Geminids",
    peakDate: "Dec 14",
    activityPeriod: "Dec 4 – Dec 20",
    zhr: 150,
    parentBody: "Asteroid 3200 Phaethon",
    speedKmS: 35,
    description: "Consistently the strongest meteor shower of the year. Unlike most showers, it originates from an asteroid.",
  }
];
