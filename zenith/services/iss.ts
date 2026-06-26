export interface IssPosition {
  name: string;
  id: number;
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: string;
  footprint: number;
  timestamp: number;
  daynum: number;
  solar_lat: number;
  solar_lon: number;
  units: string;
}

export async function fetchIssPosition(): Promise<IssPosition> {
  const response = await fetch("https://api.wheretheiss.at/v1/satellites/25544", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ISS position (${response.status})`);
  }

  return response.json();
}
