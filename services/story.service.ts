import Anthropic from "@anthropic-ai/sdk";
import { createGroqChatCompletion } from "@/lib/api/groq";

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
  storyType?: "iss" | "planet" | "meteor" | "satellite" | "constellation" | "aurora" | "asteroid" | "deep-space";
  provider?: "auto" | "groq" | "anthropic";
  simulatedMs?: number;
}

export async function generateCosmicStory(params: StoryParameters): Promise<string> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY || "";
  const groqKey = process.env.GROQ_API_KEY || "";
  const provider = params.provider || "auto";

  const dateStr = params.simulatedMs
    ? new Date(params.simulatedMs).toUTCString()
    : new Date().toUTCString();

  const prompt = `You are a poetic, philosophical, and knowledgeable astronomer speaking to someone looking up at the night sky.
Current Observing Conditions at ${params.locationName} (Coords: ${params.lat.toFixed(4)}°, ${params.lng.toFixed(4)}°):
- Simulated Date/Time: ${dateStr}
- Weather: ${params.weather.temperature}°C, ${params.weather.cloudCover}% cloud cover, wind speed ${params.weather.windSpeed} km/h.
- Visible planets: ${params.planets.join(", ") || "None currently above horizon"}.
- Overhead/Nearby satellites: ${params.satellites.join(", ") || "None currently overhead"}.
- Major upcoming event: ${params.nextEvent || "None in immediate window"}.
- NOTE: Recalculate your descriptions for this specific date and time: ${dateStr}.
${params.storyType ? `- Story Topic: Generate a narrative specifically highlighting ${params.storyType} (e.g. its historical significance, speed, distance, or role in space exploration).` : ""}

Generate a captivating "Cosmic Story" for tonight. Blend astronomical facts about the visible planets/satellites/events with poetic reflection. Keep it to 3 short paragraphs. Output standard Markdown (no extra conversational headers or explanations, just start writing the story).`;

  // 1. Try Anthropic (if requested or auto)
  if ((provider === "anthropic" || provider === "auto") && anthropicKey) {
    try {
      const anthropic = new Anthropic({ apiKey: anthropicKey });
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
      console.warn("Anthropic API failed in service:", err);
      if (provider === "anthropic") {
        return generateTemplateStory(params);
      }
    }
  }

  // 2. Try Groq (if requested, or if auto and Anthropic was skipped or failed)
  if ((provider === "groq" || provider === "auto") && groqKey) {
    try {
      const content = await createGroqChatCompletion({
        model: "llama3-70b-8192",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
      });
      if (content) return content;
    } catch (err) {
      console.warn("Groq API failed in service:", err);
    }
  }

  // 3. Fallback: Preloaded generated templates
  return generateTemplateStory(params);
}

function generateTemplateStory(params: StoryParameters): string {
  const { locationName, weather, planets, satellites, nextEvent, storyType } = params;

  if (storyType === "iss") {
    return `### Cosmic Chronicle: The Silent Voyager (ISS)

Right now, a football-field-sized sanctuary of science and cooperation is drifting 408 kilometers above us. The International Space Station, orbiting the Earth once every 92.8 minutes at a staggering speed of 27,600 km/h, represents the pinnacle of human ingenuity. The astronauts on board experience sixteen sunrises and sunsets every single day as they float in weightless wonder.

From your position in **${locationName}**, this shining point of light represents the extension of human presence into the vacuum of space. While we stand bound to the ground, they work inside a metal capsule, looking down at the blue marble we call home.

If you catch its pass tonight, let your eyes trail this artificial star. It is a symbol of curiosity, drifting silently in the cosmic shoreline, bridging the gap between Earth and the infinite void.`;
  }

  if (storyType === "aurora") {
    return `### Cosmic Chronicle: The Aurora Borealis

Right now, a wave of charged particles from the Sun—ejected during solar activity hours ago—is colliding with Earth's protective magnetic field at 600 km/s. This geomagnetic storm is funnelling solar wind down the polar field lines, where they crash into oxygen and nitrogen atoms in the upper atmosphere.

These collisions energize the gas atoms, causing them to release packets of light that glow in the characteristic greens, deep purples, and rare crimson hues of the aurora. It is a visual translation of solar activity, a planetary shield showing its work as it deflects the harsh solar wind.

For observers at high latitudes, tonight provides a front-row seat to this spectacular celestial dance. Stand outside, let your eyes adapt to the dark, and watch the curtains of light ripple across the polar sky.`;
  }

  if (storyType === "asteroid") {
    return `### Cosmic Chronicle: Near Earth Wanderers

In the quiet depths of our Solar System, millions of asteroids—leftover debris from the formation of our solar system 4.6 billion years ago—orbit the Sun. Occasionally, their paths cross ours, bringing them within close proximity of Earth.

These Near-Earth Objects (NEOs) are monitored constantly by astronomers around the globe. Tracking an asteroid's miss distance in Lunar Distances (LD) helps us gauge the threat and the opportunity for study. A house-sized asteroid passing close by is a reminder of the dynamic, ever-changing nature of the solar system.

Tonight, we look out into the dark knowing that these ancient wanderers are gliding silently among the planets, carrying the chemical signatures of the early universe, waiting for the day they might reveal their secrets to us.`;
  }

  if (storyType === "deep-space") {
    return `### Cosmic Chronicle: The Interstellar Explorers

Voyager 1, launched in September 1977, is now over 24 billion kilometers from Earth. The radio signal conveying its telemetry travels at the speed of light, yet takes over 21 hours to reach our dishes on Earth. It has crossed the heliopause and entered the cold, uncharted territory of interstellar space.

Alongside Voyager, modern sentinels like the James Webb Space Telescope sit at the L2 Lagrange point, peering back in time to capture the light of the first galaxies. These deep-space missions represent our eyes and ears, extending our senses across billions of miles of empty space.

When you look up at the dark sky above **${locationName}**, remember that human creations are already walking among the stars, carrying our questions and messages into the infinite expanse of the galaxy.`;
  }

  if (storyType === "meteor") {
    return `### Cosmic Chronicle: The Celestial Showers

Tonight, the Earth is passing through a cosmic river of dust and debris left behind by comets sweeping near the Sun. The meteors we see are not shooting stars, but grains of comet dust burning up in our upper atmosphere at speeds exceeding 60 kilometers per second.

As these tiny fragments, most no larger than a grain of sand, compress the air in front of them, they create brilliant streaks of plasma 80 kilometers above your head. The radiant of the shower, rising in the eastern sky, marks the point of origin from which these meteors appear to diverge.

Lie flat, look up, and let your eyes wander. You are observing the decay of ancient comets, a slow-motion rain of ancient space dust colliding with our atmosphere, lighting up the dark sky with fleeting streaks of fire.`;
  }

  if (storyType === "constellation") {
    return `### Cosmic Chronicle: The Celestial Tapestry

Since the dawn of humanity, we have looked up at the stars and drawn shapes in the dark. Constellations like Orion the Hunter and Ursa Major the Great Bear are more than arbitrary groupings of stars; they are maps of human mythology and memory projected onto the infinite canvas of the sky.

Each star in a constellation lies at a vastly different distance from Earth. Rigel and Betelgeuse appear side by side in Orion, yet they are separated by hundreds of light-years of empty space. The alignment is an illusion, a beautiful alignment of light that exists only from our perspective in the cosmos.

As you look up tonight, trace the invisible lines connecting these distant suns. They are beacons in the cosmic ocean, guiding our telescopes and our imaginations across the depths of time and space.`;
  }

  if (storyType === "planet") {
    return `### Cosmic Chronicle: The Wandering Stars

The word "planet" comes from the ancient Greek word for "wanderer." Unlike the background stars that appear fixed in their constellations, planets like Venus, Mars, and Jupiter slide slowly across the night sky, tracing their precise orbits around the Sun.

Each planet is a world with its own unique personality. Venus is shrouded in crushing carbon dioxide clouds; Mars is a cold, rusty desert; and Jupiter is a colossal storm-swept gas giant. Together, they reflect the light of our Sun, shining as steady, non-twinkling points of light against the stars.

Observing these worlds from **${locationName}** connects us to the clockwork mechanisms of gravity. They are our close neighbors in the solar system, drifting along their orbital tracks in a silent dance.`;
  }

  if (storyType === "satellite") {
    return `### Cosmic Chronicle: The Orbital Swarm

Beyond our atmosphere lies a busy highway of human ingenuity. Thousands of active satellites orbit the Earth every day, serving as the neural network of modern civilization. They handle our communications, predict our weather, and monitor the health of our oceans and land.

These artificial stars reflect sunlight just after sunset or before sunrise, appearing as silent, steady points of light gliding across the constellations without flashing. They are reminders of our technology reaching out into the heavens.

As you watch the sky tonight, look for these gliders. They are human-made observers, working in the cold silence of low Earth orbit to keep our world connected and informed.`;
  }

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
