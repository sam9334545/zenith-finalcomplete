export interface ZenithScoreComponents {
  issScore: number;
  satelliteScore: number;
  planetScore: number;
  constellationScore: number;
  weatherScore: number;
}

export interface ZenithScoreData {
  zenithScore: number;
  interpretation: string;
  components: ZenithScoreComponents;
  updatedAt: string;
}
