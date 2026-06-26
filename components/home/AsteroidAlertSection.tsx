"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, AlertTriangle, Eye, Zap, ArrowRight, RefreshCw } from "lucide-react";

const DEMO_ASTEROIDS = [
  {
    name: "2024 BX1",
    closeApproachDate: "2025-07-14",
    closeApproachTime: "04:22 UTC",
    missDistanceLd: 1.24,
    velocityKms: 18.4,
    estimatedDiameterMinM: 85,
    estimatedDiameterMaxM: 190,
    absoluteMagnitude: 22.1,
    sizeComparison: "City block",
    hazardScore: 78,
  },
  {
    name: "2024 PT5",
    closeApproachDate: "2025-07-19",
    closeApproachTime: "11:40 UTC",
    missDistanceLd: 3.12,
    velocityKms: 12.8,
    estimatedDiameterMinM: 12,
    estimatedDiameterMaxM: 27,
    absoluteMagnitude: 27.4,
    sizeComparison: "House",
    hazardScore: 31,
  },
  {
    name: "2024 YR4",
    closeApproachDate: "2025-07-28",
    closeApproachTime: "18:05 UTC",
    missDistanceLd: 0.89,
    velocityKms: 23.7,
    estimatedDiameterMinM: 40,
    estimatedDiameterMaxM: 90,
    absoluteMagnitude: 24.9,
    sizeComparison: "Aircraft carrier",
    hazardScore: 85,
  },
  {
    name: "2019 OK",
    closeApproachDate: "2025-08-03",
    closeApproachTime: "08:30 UTC",
    missDistanceLd: 5.44,
    velocityKms: 9.3,
    estimatedDiameterMinM: 57,
    estimatedDiameterMaxM: 130,
    absoluteMagnitude: 23.8,
    sizeComparison: "Football field",
    hazardScore: 45,
  },
];

function HazardMeter({ score }: { score: number }) {
  const color = score > 70 ? "#ef4444" : score > 50 ? "#f59e0b" : "#22c55e";
  const r = 18;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" fill="transparent" />
        <circle
          cx="22"
          cy="22"
          r={r}
          stroke={color}
          strokeWidth="3.5"
          fill="transparent"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${color}80)` }}
        />
      </svg>
      <div className="absolute text-center">
        <span className="text-xs font-bold font-mono" style={{ color }}>{score}</span>
      </div>
    </div>
  );
}

export function AsteroidAlertSection() {
  const [asteroids, setAsteroids] = useState(DEMO_ASTEROIDS);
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

  useEffect(() => {
    if (!inView) return;
    const fetchAsteroids = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/asteroids");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) setAsteroids(data);
        }
      } catch { /* Use demo data */ }
      setLoading(false);
    };
    fetchAsteroids();
  }, [inView]);

  return (
    <section
      id="events"
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] bg-red-500/3 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-red-400 font-bold text-xs tracking-widest uppercase">VI</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">ASTEROID ALERT CENTER</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
              Near-Earth Object
              <br />
              <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
                Threat Monitor
              </span>
            </h2>
            <p className="mt-4 text-sm text-white/50 max-w-lg">
              Real-time tracking of potentially hazardous asteroids making close approaches to Earth. 
              Data sourced from NASA JPL Center for Near Earth Object Studies.
            </p>
          </div>

          <div className="mt-6 lg:mt-0 flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              <span className="text-xs font-bold text-red-400 font-mono">
                {asteroids.filter(a => a.hazardScore > 70).length} HAZARDOUS
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Eye className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-400 font-mono">
                {asteroids.length} TRACKED
              </span>
            </div>
          </div>
        </motion.div>

        {/* Asteroids Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {asteroids.map((ast, idx) => (
            <motion.div
              key={ast.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              whileHover={{ scale: 1.01, borderColor: ast.hazardScore > 70 ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.2)" }}
              className={`rounded-2xl border p-5 transition-all duration-300 cursor-default ${
                ast.hazardScore > 70
                  ? "border-red-500/15 bg-red-950/10"
                  : "border-white/[0.06] bg-white/[0.01]"
              }`}
            >
              {/* Top Row */}
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[8px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                        ast.hazardScore > 70
                          ? "bg-red-600/15 border border-red-500/30 text-red-400"
                          : "bg-amber-600/10 border border-amber-500/20 text-amber-400"
                      }`}
                    >
                      {ast.hazardScore > 70 ? "⚠ POTENTIALLY HAZARDOUS" : "WATCH LIST"}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white font-mono">{ast.name}</h3>
                  <p className="text-[10px] text-white/40 mt-0.5 font-mono">
                    Approach: {ast.closeApproachDate} at {ast.closeApproachTime}
                  </p>
                </div>
                <HazardMeter score={ast.hazardScore} />
              </div>

              {/* Divider */}
              <div className="my-4 border-t border-white/[0.06]" />

              {/* Stats Row */}
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { label: "MISS DIST.", value: `${ast.missDistanceLd.toFixed(2)} LD`, highlight: ast.missDistanceLd < 2 },
                  { label: "VELOCITY", value: `${ast.velocityKms.toFixed(1)} km/s`, highlight: false },
                  { label: "DIAMETER", value: `~${Math.round((ast.estimatedDiameterMinM + ast.estimatedDiameterMaxM) / 2)}m`, highlight: false },
                  { label: "SCALE", value: ast.sizeComparison, highlight: false },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white/[0.02] rounded-lg p-2">
                    <p className="text-[7.5px] uppercase tracking-wider text-white/40 font-mono">{stat.label}</p>
                    <p className={`text-[10px] font-bold mt-0.5 font-mono ${stat.highlight ? "text-red-400" : "text-white"}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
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
            href="/explore?tab=asteroids"
            className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-red-400 hover:text-red-300 transition-all"
          >
            <ShieldAlert className="h-4 w-4" />
            View Full NEO Database
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
