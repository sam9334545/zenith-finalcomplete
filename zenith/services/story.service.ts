import Anthropic from "@anthropic-ai/sdk";

export interface StoryParameters {
  lat: number;
  lng: number;
  locationName: string;
  weather: {
    temperature: number;
    cloudCover: number;
    windSpeed: number;
  };
  planets: string[];
  satellites: string[];
  nextEvent: string;
}

export async function generateCosmicStory(params: StoryParameters): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY || "";
  
  if (apiKey) {
    try {
      const anthropic = new Anthropic({ apiKey });
      const prompt = `You are a poetic, philosophical, and knowledgeable astronomer speaking to someone looking up at the night sky.
Current Observing Conditions at ${params.locationName} (Coords: ${params.lat.toFixed(4)}°, ${params.lng.toFixed(4)}°):
- Weather: ${params.weather.temperature}°C, ${params.weather.cloudCover}% cloud cover, wind speed ${params.weather.windSpeed} km/h.
- Visible planets: ${params.planets.join(", ") || "None currently above horizon"}.
- Overhead/Nearby satellites: ${params.satellites.join(", ") || "None currently overhead"}.
- Major upcoming event: ${params.nextEvent || "None in immediate window"}.

Generate a captivating "Cosmic Story" for tonight. Blend astronomical facts about the visible planets/satellites with poetic reflection. Keep it to 3 short paragraphs. Output standard Markdown (no extra conversational headers or explanations, just start writing the story).`;

      const message = await anthropic.messages.create({
        model: "claude-3-5-sonnet-latest",
        max_tokens: 600,
        messages: [{ role: "user", content: prompt }],
      });

      const block = message.content[0];
      if (block && block.type === "text") {
        return block.text.trim();
      }
    } catch (err) {
      console.warn("Failed to generate cosmic story with Anthropic API, falling back to templates:", err);
    }
  }

  return generateTemplateStory(params);
}

function generateTemplateStory(params: StoryParameters): string {
  const { locationName, weather, planets, satellites, nextEvent } = params;
  
  const greeting = `From the coordinates of ${locationName}, the universe unfolds its silent tapestry. Tonight, the atmosphere rests at ${weather.temperature}°C with a ${weather.cloudCover}% shroud of clouds.`;
  
  let planetSection = "";
  if (planets.length > 0) {
    const list = planets.join(" and ");
    planetSection = ` In the celestial expanse, ${list} shine as silent beacons. These worlds, tracing their ancient Keplerian paths, serve as glowing anchors for our gaze, reflecting the sunlight from millions of miles away.`;
  } else {
    planetSection = " The planets remain hidden beneath the horizon for now, leaving the stage to the distant, twinkling constellations and the deep, silent void.";
  }

  let satelliteSection = "";
  if (satellites.length > 0) {
    satelliteSection = ` Overhead, the human-made constellations glide silently: ${satellites.join(" and ")} pass across the sky. These orbiters, traveling at over twenty-seven thousand kilometers per hour, are bright symbols of humanity's curiosity drifting among the stars.`;
  } else {
    satelliteSection = " The human-made satellites travel their quiet, invisible tracks, leaving the deep sky to the ancient stars.";
  }

  let eventSection = "";
  if (nextEvent) {
    eventSection = ` Anticipation builds for the upcoming event: **${nextEvent}**. In these fleeting moments, our small corner of the planet aligns with the grand motions of the cosmos.`;
  } else {
    eventSection = " Let your eyes adapt to the dark, and watch the slow rotation of the heavens. In the silence of the night, every observer is a traveler in time.";
  }

  const weatherAdvice = weather.cloudCover > 50 
    ? "\n\nThough clouds veil the stars tonight, remember that the universe remains active above them. The ISS still orbits, the planets still revolve, and the sky is only temporarily hidden."
    : "\n\nWith clear skies above, conditions are perfect to look up and lose yourself in the infinite. Let your eyes wander the starfields and trace the orbits of our cosmic companions.";

  return `### Cosmic Chronicle for ${locationName}

${greeting}${planetSection}

${satelliteSection}${eventSection}${weatherAdvice}`;
}
