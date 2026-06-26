export interface ZenithScoreComponents {
  issScore: number;
  satelliteScore: number;
  planetScore: number;
  constellationScore: number;
  weatherScore: number;
  moonScore: number;
  lightPollutionScore: number;
  atmosphericScore: number;
  spaceWeatherScore: number;
  meteorScore: number;
  brightnessScore: number;
}

export interface ZenithScoreData {
  zenithScore: number;
  interpretation: string;
  components: ZenithScoreComponents;
  updatedAt: string;
}
