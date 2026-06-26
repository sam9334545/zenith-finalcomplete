"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Award, Trophy, Star, Zap } from "lucide-react";

const COMPONENTS = [
  { id: "iss", label: "ISS Visibility", value: 82, icon: "🛸", color: "#3b82f6", desc: "ISS passes predicted tonight" },
  { id: "satellites", label: "Satellite Density", value: 71, icon: "📡", color: "#8b5cf6", desc: "5,240 active satellites tracked" },
  { id: "brightness", label: "Sky Brightness", value: 88, icon: "⭐", color: "#f59e0b", desc: "Bortle 3 — Excellent dark sky" },
  { id: "planets", label: "Planetary Altitude", value: 74, icon: "🪐", color: "#f97316", desc: "4 planets above 30° tonight" },
  { id: "constellations", label: "Constellation Score", value: 90, icon: "✨", color: "#10b981", desc: "72 of 88 above horizon" },
  { id: "weather", label: "Cloud Cover Factor", value: 85, icon: "☁️", color: "#06b6d4", desc: "Only 15% cloud cover tonight" },
  { id: "seeing", label: "Astronomical Seeing", value: 78, icon: "👁️", color: "#ec4899", desc: "Seeing 7/9 — Very good" },
];

const BADGES = [
  { id: "darksky", label: "Dark Sky", icon: "🌌", condition: "Bortle < 4", earned: true },
  { id: "deepnight", label: "Deep Night", icon: "🔭", condition: "Score > 80", earned: true },
  { id: "meteor", label: "Meteor Hunter", icon: "💫", condition: "Active shower", earned: false },
  { id: "aurora", label: "Aurora Chaser", icon: "🌈", condition: "Kp > 5", earned: false },
  { id: "planet", label: "Planet Watcher", icon: "🪐", condition: "4+ planets", earned: true },
  { id: "iss", label: "ISS Spotter", icon: "🛸", condition: "ISS pass tonight", earned: true },
];

function AnimatedScore({ target }: { target: number }) {
  const [displayed, setDisplayed] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setInView(true); obs.disconnect(); } },
      { rootMargin: "50px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setDisplayed(start);
      if (start >= target) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{displayed}</span>;
}

function ScoreWheel({ score, size = 180 }: { score: number; size?: number }) {
  const r = (size - 20) / 2;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;
  const center = size / 2;

  const getColor = (s: number) =>
    s >= 80 ? "#22c55e" : s >= 60 ? "#3b82f6" : s >= 40 ? "#f59e0b" : "#ef4444";
  const color = getColor(score);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background track */}
        <circle cx={center} cy={center} r={r} stroke="rgba(255,255,255,0.05)" strokeWidth="10" fill="transparent" />
        {/* Score fill */}
        <circle
          cx={center}
          cy={center}
          r={r}
          stroke={color}
          strokeWidth="10"
          fill="transparent"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 12px ${color}80)`, transition: "stroke-dasharray 1.5s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-5xl font-black font-mono" style={{ color }}>
          <AnimatedScore target={score} />
        </div>
        <p className="text-[8px] text-white/40 uppercase tracking-[0.2em] font-mono mt-1">/ 100</p>
      </div>
    </div>
  );
}

export function ZenithScoreSection() {
  const zenithScore = Math.round(COMPONENTS.reduce((acc, c) => acc + c.value, 0) / COMPONENTS.length);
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

  return (
    <section
      id="score"
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[400px] bg-blue-600/5 rounded-full blur-[150px]" />
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-purple-600/4 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-blue-400 font-bold text-xs tracking-widest uppercase">XII</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">ZENITH SCORE LAB</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
            Your Sky Intelligence
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Score Breakdown
            </span>
          </h2>
          <p className="mt-4 text-sm text-white/50 max-w-lg mx-auto">
            Zenith analyzes 11+ variables in real-time to compute your personal sky observation 
            readiness score. Updated every 15 minutes.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Score Wheel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-4 flex flex-col items-center"
          >
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.01] p-8 w-full flex flex-col items-center">
              {inView && <ScoreWheel score={zenithScore} size={200} />}

              <div className="mt-6 w-full space-y-3">
                <div className="flex items-center justify-between p-3 bg-white/[0.02] rounded-xl">
                  <span className="text-[10px] text-white/50 font-mono uppercase">Observation Readiness</span>
                  <span className="text-[10px] font-bold text-emerald-400 font-mono">
                    {zenithScore >= 80 ? "PRIME NIGHT" : zenithScore >= 60 ? "GOOD NIGHT" : "FAIR NIGHT"}
                  </span>
                </div>
                <p className="text-[10px] text-white/50 text-center leading-relaxed font-mono">
                  {zenithScore >= 80
                    ? "Exceptional conditions. Tonight is perfect for deep-sky imaging and naked-eye observation."
                    : zenithScore >= 60
                    ? "Good conditions for most astronomical activities tonight."
                    : "Moderate conditions. Bright planets and the Moon are still accessible."}
                </p>
              </div>
            </div>

            {/* Badges */}
            <div className="mt-4 w-full rounded-2xl border border-white/[0.06] bg-white/[0.01] p-4">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                <p className="text-[9px] font-bold uppercase tracking-wider text-white/60">Observation Badges</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BADGES.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-lg p-2 text-center border transition-all ${
                      badge.earned
                        ? "border-amber-500/20 bg-amber-950/10"
                        : "border-white/[0.04] bg-white/[0.01] opacity-40"
                    }`}
                  >
                    <span className="text-lg">{badge.icon}</span>
                    <p className={`text-[7px] font-bold mt-1 ${badge.earned ? "text-amber-400" : "text-white/30"}`}>
                      {badge.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Component Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-8 space-y-3"
          >
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 font-mono mb-5">
              Component Matrix — {COMPONENTS.length} Variables Analyzed
            </h3>

            {COMPONENTS.map((comp, idx) => (
              <motion.div
                key={comp.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08] transition-all"
              >
                <span className="text-xl flex-shrink-0">{comp.icon}</span>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-bold text-white">{comp.label}</span>
                    <span className="text-[10px] font-bold font-mono" style={{ color: comp.color }}>
                      {comp.value} / 100
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${comp.value}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: idx * 0.07, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{
                        background: comp.color,
                        boxShadow: `0 0 8px ${comp.color}50`,
                      }}
                    />
                  </div>
                  <p className="text-[8.5px] text-white/30 mt-1 font-mono">{comp.desc}</p>
                </div>
              </motion.div>
            ))}

            {/* Live refresh indicator */}
            <div className="flex items-center gap-2 mt-4 px-2">
              <Zap className="h-3 w-3 text-blue-400 animate-pulse" />
              <span className="text-[9px] text-white/30 font-mono">Score refreshes every 15 minutes based on your location</span>
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 flex justify-center"
        >
          <a
            href="/explore?tab=score"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-8 py-4 text-xs font-bold uppercase tracking-wider text-white transition-all shadow-lg shadow-blue-500/20"
          >
            <Star className="h-4 w-4" />
            View My Full Zenith Score
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
