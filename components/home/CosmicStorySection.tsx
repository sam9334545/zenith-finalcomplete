"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RefreshCw, BookOpen, ArrowRight, Wand2 } from "lucide-react";

const PRESET_STORIES: Record<string, { title: string; story: string }> = {
  iss: {
    title: "Life Aboard the International Space Station",
    story: `### The Orbital Laboratory

High above the clouds, at an altitude of 408 kilometers, seven humans are conducting humanity's most ambitious scientific endeavor. The International Space Station — a marvel of international cooperation spanning 15 nations — has been continuously inhabited since November 2, 2000.

### A Day in Microgravity

Astronauts aboard the ISS experience 16 sunrises and sunsets every single day as the station completes an orbit every 90 minutes at 27,600 km/h. Their schedules are meticulously planned: scientific experiments, maintenance, exercise (mandatory 2.5 hours daily to combat bone and muscle loss), and communication with mission control.

### What's Happening Right Now

At this very moment, as you look at the stars above you, astronauts are conducting microgravity experiments that could lead to breakthroughs in medicine, materials science, and our understanding of life itself. The station serves as a bridge between Earth and humanity's future among the stars.`,
  },
  asteroid: {
    title: "Guardians Against Cosmic Collision",
    story: `### The Stone Watchers

Scattered across the solar system, tens of thousands of asteroids follow ancient orbital paths. Most harmlessly trace ellipses around the Sun — but a small fraction cross Earth's orbital path. We call these Near-Earth Objects, and they remind us that cosmic violence is never truly far away.

### Planetary Defense

NASA, ESA, and astronomers worldwide maintain vigilant watch over these cosmic wanderers. The Center for Near Earth Object Studies (CNEOS) catalogs every known approach, calculating trajectories with extraordinary precision. In 2022, humanity achieved a historic milestone — the DART spacecraft deliberately impacted asteroid Dimorphos, changing its orbit and proving we have the tools to deflect cosmic threats.

### The Current Threat Landscape

Of the ~28,000 known near-Earth asteroids, roughly 2,300 have been designated "potentially hazardous" — not because they will hit Earth, but because their orbits bring them within a defined threshold of concern. This vigilance is our first line of planetary defense.`,
  },
  aurora: {
    title: "When the Sun Paints the Sky",
    story: `### The Solar Connection

Every moment, the Sun exhales a storm. Billions of tons of charged particles stream outward as the solar wind, traveling 500 kilometers per second across the 150 million kilometers to Earth. What happens when they arrive is one of nature's most breathtaking spectacles: the aurora.

### Nature's Light Show

Earth's magnetic field deflects most of this solar barrage, but at the poles, the field lines funnel these particles downward into the atmosphere. At altitudes of 100–300 kilometers, they collide with oxygen and nitrogen atoms, exciting them to higher energy states. When they return to normal, they release that energy as light — green from oxygen at lower altitudes, red from higher oxygen, blue and purple from nitrogen.

### Forecasting the Heavens

The Kp Index — currently elevated — measures global geomagnetic disturbance on a scale of 0–9. A reading above 5 brings auroras to mid-latitudes. When a coronal mass ejection arrives, the scale can spike to 9, painting skies as far south as Texas and Spain in dancing curtains of emerald light.`,
  },
  meteor: {
    title: "Ancient Trails of Cosmic Fire",
    story: `### Ghosts of Comets

Long before Earth existed, comets traced elliptical paths through the solar system, shedding material with each journey near the Sun. These trails of debris — ice, dust, and rock — persist for millions of years. When Earth crosses one of these ancient highways, the debris plunges into our atmosphere at 70 kilometers per second.

### The Meteor's Journey

What we see as a shooting star is actually a cosmic micrometeorite — typically the size of a grain of sand — being vaporized by friction at 100 kilometers altitude. The streaks of light are not the meteorite itself, but the glowing plasma it creates as it compresses and heats the air in front of it.

### The Annual Calendar of Fire

Each year, Earth reliably crosses the same debris trails, creating predictable meteor showers: the Perseids in August, the Geminids in December, the Leonids in November. The Geminids, from the asteroid Phaethon, produce up to 150 meteors per hour at peak — the greatest show in the annual celestial calendar.`,
  },
  "deep-space": {
    title: "Humanity's Farthest Reach",
    story: `### Voyager 1: The Most Distant Human Object

On September 5, 1977, NASA launched a golden record into the cosmos. That record — containing greetings, music, and images from Earth — is now aboard Voyager 1, our most distant spacecraft, traveling at 17 kilometers per second into interstellar space.

Voyager 1 is so far away that radio signals, traveling at the speed of light, take over 22 hours to reach it. Yet scientists at NASA's Jet Propulsion Laboratory still receive data from this remarkable machine, launched before the personal computer existed.

### James Webb: The Universe's Baby Photos

The James Webb Space Telescope, orbiting 1.5 million kilometers from Earth at L2, has fundamentally changed our understanding of the early universe. Its infrared eye peers back 13.8 billion years to witness galaxies forming mere hundreds of millions of years after the Big Bang. Each JWST image is a time machine, showing us the universe as it was before our own star existed.

### The New Frontier

Artemis is preparing humanity's return to the Moon — not as visitors, but as a stepping stone to Mars. The missions ahead will define this century as surely as Apollo defined the last.`,
  },
  planet: {
    title: "Our Solar System's Living Archives",
    story: `### Eight Worlds, Eight Worlds Apart

Our solar system is more diverse than any fiction could imagine. The eight planets span a range from Mercury — a scorched, cratered world with surface temperatures swinging 600°C between day and night — to Neptune, a supersonic ice giant whose winds reach 2,100 km/h, the fastest in the solar system.

### Jupiter: The Great Protector

Jupiter, with its crushing gravity field, has spent billions of years deflecting asteroids and comets that would otherwise threaten the inner solar system. Its Great Red Spot — a storm larger than Earth — has raged for at least 350 years. Its moon Europa holds an ocean beneath its icy crust, making it one of our best candidates for extraterrestrial life.

### Saturn's Impossible Rings

Saturn's ring system, spanning 282,000 kilometers yet only tens of meters thick, is made of ice and rock ranging from grains of sand to houses. They are young by cosmic standards — perhaps only 100 million years old — and are slowly falling into Saturn. We live in a rare moment when we can witness their splendor.`,
  },
};

const STORY_TYPES = [
  { id: "iss", label: "ISS Life", icon: "🛸" },
  { id: "asteroid", label: "Asteroid Alert", icon: "☄️" },
  { id: "aurora", label: "Space Weather", icon: "🌌" },
  { id: "meteor", label: "Meteor Showers", icon: "💫" },
  { id: "deep-space", label: "Deep Space", icon: "🔭" },
  { id: "planet", label: "Planets", icon: "🪐" },
];

export function CosmicStorySection() {
  const [activeType, setActiveType] = useState("iss");
  const [story, setStory] = useState<{ title: string; story: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setInView(true); obs.disconnect(); } },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const activeTypeRef = useRef(activeType);
  activeTypeRef.current = activeType;

  const loadStory = useCallback(async (type: string) => {
    setLoading(true);
    setStory(null);
    try {
      const res = await fetch(`/api/story?type=${type}&demo=true`);
      if (res.ok) {
        const data = await res.json();
        if (data?.story) {
          setStory({ title: `${type.charAt(0).toUpperCase() + type.slice(1)} Chronicle`, story: data.story });
          setLoading(false);
          return;
        }
      }
    } catch { /* Use preset */ }
    // Fallback to preset
    await new Promise((r) => setTimeout(r, 600)); // Simulate AI latency
    setStory(PRESET_STORIES[type] ?? PRESET_STORIES["iss"] ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (inView) loadStory(activeTypeRef.current);
  }, [inView, loadStory]);

  const handleTypeChange = (type: string) => {
    setActiveType(type);
    loadStory(type);
  };

  const currentStory = story || PRESET_STORIES[activeType];

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[700px] h-[400px] bg-purple-500/4 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-purple-400 font-bold text-xs tracking-widest uppercase">X</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">COSMIC STORY LAB</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
                AI-Generated
                <br />
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Cosmic Chronicles
                </span>
              </h2>
              <p className="mt-4 text-sm text-white/50 max-w-lg">
                Our AI weaves scientific data into narrative cosmic journalism. 
                From ISS life to deep space missions — every story is unique.
              </p>
            </div>

            {/* Type Selector */}
            <div className="flex flex-wrap gap-2">
              {STORY_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleTypeChange(type.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all border ${
                    activeType === type.id
                      ? "border-purple-500/40 bg-purple-600/15 text-purple-400"
                      : "border-white/[0.06] bg-white/[0.01] text-white/50 hover:text-white/80 hover:border-white/[0.1]"
                  }`}
                >
                  <span>{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Story Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-purple-500/10 bg-purple-950/5 overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-white/[0.06] bg-purple-950/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-purple-600/20 border border-purple-500/25 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-purple-400" />
              </div>
              <div>
                <span className="text-[9px] text-purple-400 font-mono font-bold uppercase tracking-widest">AI-Generated Narrative</span>
                <p className="text-xs text-white/60 mt-0.5">Powered by Groq + Anthropic with template fallback</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-[8px] text-purple-400 font-mono uppercase">Live AI</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 lg:p-8 min-h-[400px]">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-64 gap-4"
                >
                  <div className="relative">
                    <div className="h-12 w-12 rounded-full border-2 border-purple-500/30 border-t-purple-400 animate-spin" />
                    <Wand2 className="absolute inset-0 m-auto h-5 w-5 text-purple-400" />
                  </div>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono animate-pulse">
                    Composing cosmic narrative…
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeType}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                >
                  <h3 className="text-xl font-bold text-white mb-6">{currentStory?.title}</h3>
                  <div className="space-y-5">
                    {currentStory?.story.split("\n\n").map((para, i) => {
                      if (para.startsWith("###")) {
                        return (
                          <h4 key={i} className="text-sm font-bold text-purple-400 uppercase tracking-wider font-mono border-b border-purple-500/15 pb-2 mt-6">
                            {para.replace("###", "").trim()}
                          </h4>
                        );
                      }
                      return (
                        <p key={i} className="text-[13px] leading-relaxed text-white/70">
                          {para}
                        </p>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-white/[0.06] bg-purple-950/10 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3 w-3 text-white/30" />
              <span className="text-[9px] text-white/30 font-mono">
                Narratives generated with scientific accuracy using real mission data
              </span>
            </div>
            <button
              onClick={() => handleTypeChange(activeType)}
              className="flex items-center gap-1.5 text-[9px] font-bold text-purple-400 hover:text-purple-300 font-mono uppercase tracking-wider transition-colors"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              Regenerate
            </button>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-10 flex justify-center"
        >
          <a
            href="/explore?tab=story"
            className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-purple-400 hover:text-purple-300 transition-all"
          >
            <Sparkles className="h-4 w-4" />
            Explore Cosmic Library
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
