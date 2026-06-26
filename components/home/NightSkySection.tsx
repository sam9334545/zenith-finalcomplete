"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Eye, Cloud, Moon, Wind, Star, ArrowRight, Thermometer } from "lucide-react";

// Moon phases
const MOON_PHASES = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

function getMoonPhase(): { emoji: string; name: string; illumination: number } {
  const knownNew = new Date("2000-01-06").getTime();
  const synodic = 29.53058867 * 24 * 3600 * 1000;
  const now = Date.now();
  const phase = ((now - knownNew) % synodic) / synodic;
  const illumination = Math.round(Math.abs(Math.cos(phase * 2 * Math.PI) * 100));
  const idx = Math.floor(phase * 8) % 8;
  const names = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  return { emoji: MOON_PHASES[idx] ?? "🌑", name: names[idx] ?? "New Moon", illumination };
}

const SEEING_LABELS = ["Awful", "Very Poor", "Poor", "Below Average", "Average", "Above Average", "Good", "Very Good", "Excellent", "Perfect"];
const SEEING_COLORS = ["#ef4444", "#ef4444", "#f97316", "#f97316", "#eab308", "#84cc16", "#22c55e", "#10b981", "#06b6d4", "#3b82f6"];

const DEMO_NIGHTS_TEMPLATE = Array.from({ length: 7 }, (_, i) => ({
  dayOffset: i,
  seeingBase: i * 1.2,
  cloudsBase: 40 - i * 8,
  transparencyBase: i * 0.8,
}));

function SeeingBar({ value, max = 9 }: { value: number; max?: number }) {
  const pct = (value / max) * 100;
  const color = SEEING_COLORS[value] || "#3b82f6";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
      <span className="text-[9px] font-mono font-bold w-4 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

export function NightSkySection() {
  const [mounted, setMounted] = useState(false);
  const [demoNights, setDemoNights] = useState<any[]>([]);
  const [moon, setMoon] = useState<any>({ emoji: "🌑", name: "New Moon", illumination: 0 });
  const [stars, setStars] = useState<any[]>([]);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
    setMoon(getMoonPhase());
    
    // Generate dates and random values on client side once mounted
    const computedNights = DEMO_NIGHTS_TEMPLATE.map((t) => {
      const date = new Date();
      date.setDate(date.getDate() + t.dayOffset);
      const seeing = 4 + Math.round(Math.sin(t.seeingBase) * 2 + Math.random() * 2);
      const clouds = Math.max(0, Math.min(100, t.cloudsBase + Math.random() * 20));
      const transparency = 3 + Math.round(Math.cos(t.transparencyBase) * 2);
      const score = Math.round((seeing / 9) * 0.4 * 100 + (1 - clouds / 100) * 0.4 * 100 + (transparency / 5) * 0.2 * 100);
      return {
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        seeing: Math.max(1, Math.min(9, seeing)),
        clouds: Math.round(clouds),
        transparency: Math.max(1, Math.min(5, transparency)),
        humidity: 40 + Math.round(Math.random() * 30),
        score,
      };
    });
    setDemoNights(computedNights);

    // Generate random stars layout client-side
    const computedStars = Array.from({ length: 30 }, () => ({
      width: Math.random() * 1.5 + 0.5,
      height: Math.random() * 1.5 + 0.5,
      top: Math.random() * 100,
      left: Math.random() * 100,
      opacity: Math.random() * 0.4 + 0.1,
      delay: Math.random() * 3,
      duration: Math.random() * 3 + 2,
    }));
    setStars(computedStars);
  }, []);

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

  const tonight = demoNights[0] || { dayName: "Tonight", date: "--", seeing: 5, clouds: 20, transparency: 3, score: 70 };
  const bestNight = demoNights.length > 0
    ? [...demoNights].sort((a, b) => b.score - a.score)[0]
    : tonight;

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {mounted && stars.map((star, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              width: `${star.width}px`,
              height: `${star.height}px`,
              top: `${star.top}%`,
              left: `${star.left}%`,
              opacity: star.opacity,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[300px] bg-indigo-500/3 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between mb-12"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-indigo-400 font-bold text-xs tracking-widest uppercase">VIII</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">NIGHT SKY FORECAST</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
              Your Skies,
              <br />
              <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
                7 Nights Ahead
              </span>
            </h2>
            <p className="mt-4 text-sm text-white/50 max-w-lg">
              Astronomical seeing, transparency, humidity, cloud cover, and moon phase — 
              all combined into a single observation quality score.
            </p>
          </div>

          {/* Moon Phase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 lg:mt-0 rounded-2xl border border-indigo-500/15 bg-indigo-950/10 p-5 flex items-center gap-4"
          >
            <div className="text-5xl">{moon.emoji}</div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-white/40 font-mono">Current Moon Phase</p>
              <p className="text-sm font-bold text-white mt-0.5">{moon.name}</p>
              <p className="text-[10px] text-indigo-400 font-mono mt-0.5">{moon.illumination}% illuminated</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Tonight Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 rounded-2xl border border-indigo-500/15 bg-indigo-950/5 p-6"
        >
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-400 font-mono">TONIGHT</span>
              </div>
              <p className="text-lg font-bold text-white">{tonight.dayName}, {tonight.date}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Eye, label: "Seeing", value: `${tonight.seeing}/9`, sub: SEEING_LABELS[tonight.seeing], color: SEEING_COLORS[tonight.seeing] },
                { icon: Cloud, label: "Cloud Cover", value: `${tonight.clouds}%`, sub: tonight.clouds < 20 ? "Clear" : tonight.clouds < 50 ? "Partly Cloudy" : "Overcast", color: tonight.clouds < 30 ? "#22c55e" : "#f59e0b" },
                { icon: Wind, label: "Transparency", value: `${tonight.transparency}/5`, sub: tonight.transparency >= 4 ? "Excellent" : "Good", color: "#8b5cf6" },
                { icon: Thermometer, label: "Obs. Score", value: `${tonight.score}`, sub: tonight.score > 75 ? "Prime Night" : tonight.score > 55 ? "Good Night" : "Fair", color: tonight.score > 75 ? "#22c55e" : tonight.score > 55 ? "#3b82f6" : "#f59e0b" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-[8px] uppercase tracking-wider text-white/40 font-mono">{stat.label}</p>
                  <p className="text-xl font-black font-mono mt-1" style={{ color: stat.color }}>{stat.value}</p>
                  <p className="text-[8px] text-white/50 mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* 7-Day Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {(demoNights.length > 0 ? demoNights : DEMO_NIGHTS_TEMPLATE).map((night: any, idx) => {
            const isBest = mounted && night.dayName === bestNight.dayName;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`rounded-xl border p-4 flex flex-col gap-2 relative overflow-hidden cursor-default transition-all hover:scale-[1.02] ${
                  isBest
                    ? "border-emerald-500/25 bg-emerald-950/10"
                    : "border-white/[0.06] bg-white/[0.01]"
                }`}
              >
                {isBest && (
                  <div className="absolute top-2 right-2">
                    <span className="text-[7px] px-1.5 py-0.5 rounded bg-emerald-600/20 text-emerald-400 font-mono font-bold uppercase">Best</span>
                  </div>
                )}

                <div>
                  <p className="text-[9px] font-bold text-white">{mounted ? night.dayName : "..."}</p>
                  <p className="text-[8px] text-white/40 font-mono">{mounted ? night.date : ""}</p>
                </div>

                {/* Score Circle */}
                <div className="flex justify-center py-1">
                  <div
                    className="text-lg font-black font-mono"
                    style={{
                      color: mounted && night.score > 75 ? "#22c55e" : mounted && night.score > 55 ? "#3b82f6" : "#f59e0b",
                    }}
                  >
                    {mounted ? night.score : "—"}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[8px] font-mono">
                    <span className="text-white/40">Seeing</span>
                    <span className="text-white">{night.seeing}/9</span>
                  </div>
                  <SeeingBar value={night.seeing} />
                  <div className="flex justify-between text-[8px] font-mono">
                    <span className="text-white/40">Clouds</span>
                    <span className={night.clouds < 30 ? "text-emerald-400" : "text-amber-400"}>{night.clouds}%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-10 flex justify-center"
        >
          <a
            href="/explore?tab=nightsky"
            className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 transition-all"
          >
            <Star className="h-4 w-4" />
            Full Night Sky Planner
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
