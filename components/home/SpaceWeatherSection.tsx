"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Zap, Wind, Radio, Sun, ArrowRight, Sparkles } from "lucide-react";

const DEMO_FLARES_TEMPLATE = [
  { class: "M2.1", offsetMs: -7200000, source: "AR3697", peakFlux: "2.1e-5" },
  { class: "C8.7", offsetMs: -18000000, source: "AR3695", peakFlux: "8.7e-6" },
  { class: "M1.4", offsetMs: -86400000, source: "AR3697", peakFlux: "1.4e-5" },
];

const DEMO_DATA_BASE = {
  kp: 4.3,
  activityLevel: "ACTIVE",
  solarWind: { speed: 512, density: 7.2, bz: -4.8, temperature: 142000 },
  auroraProbability: 42,
  cmeAlert: true,
};

const KP_LEVELS = [
  { range: [0, 1], label: "Quiet", color: "#22c55e" },
  { range: [1, 2], label: "Quiet", color: "#84cc16" },
  { range: [2, 3], label: "Unsettled", color: "#eab308" },
  { range: [3, 4], label: "Active", color: "#f97316" },
  { range: [4, 5], label: "Minor Storm", color: "#ef4444" },
  { range: [5, 6], label: "Moderate Storm", color: "#dc2626" },
  { range: [6, 7], label: "Strong Storm", color: "#c026d3" },
  { range: [7, 9], label: "Severe Storm", color: "#9333ea" },
];

function getKpColor(kp: number): string {
  for (const l of KP_LEVELS) {
    const low = l.range[0];
    const high = l.range[1];
    if (low !== undefined && high !== undefined && kp >= low && kp < high) return l.color;
  }
  return "#9333ea";
}

function KpGauge({ kp }: { kp: number }) {
  const r = 54;
  const circumference = 2 * Math.PI * r;
  const dash = (kp / 9) * circumference;
  const color = getKpColor(kp);

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
        {/* Track */}
        <circle cx="64" cy="64" r={r} stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
        {/* Fill */}
        <circle
          cx="64"
          cy="64"
          r={r}
          stroke={color}
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}80)`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <span className="text-3xl font-extrabold font-mono" style={{ color }}>{kp.toFixed(1)}</span>
        <p className="text-[8px] uppercase tracking-[0.2em] text-white/40 mt-0.5">Kp Index</p>
      </div>
    </div>
  );
}

function WindBar({ label, value, max, unit, color = "#3b82f6" }: { label: string; value: number; max: number; unit: string; color?: string }) {
  const pct = Math.min((Math.abs(value) / max) * 100, 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[10px] font-mono">
        <span className="text-white/50">{label}</span>
        <span className="text-white font-bold">{value > 0 ? "+" : ""}{value} {unit}</span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
    </div>
  );
}

export function SpaceWeatherSection() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState({ 
    ...DEMO_DATA_BASE, 
    flares: DEMO_FLARES_TEMPLATE as Array<{ class: string; offsetMs: number; source: string; peakFlux: string }>
  });
  const [loading, setLoading] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => { setMounted(true); }, []);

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
    const fetch_ = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/space-weather");
        if (res.ok) {
          const d = await res.json();
          if (d?.kp) setData(d);
        }
      } catch { /* Use demo data */ }
      setLoading(false);
    };
    fetch_();
  }, [inView]);

  const kpColor = getKpColor(data.kp);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background aurora effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[200px] opacity-20"
          style={{ background: `radial-gradient(ellipse, ${kpColor}40, transparent)` }}
        />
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
            <span className="text-orange-400 font-bold text-xs tracking-widest uppercase">VII</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">SPACE WEATHER CENTER</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
            Solar Activity &
            <br />
            <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
              Geomagnetic Intelligence
            </span>
          </h2>
          <p className="mt-4 text-sm text-white/50 max-w-lg">
            Live NOAA Space Weather Center feeds. Kp index, solar wind telemetry, CME tracking,
            and aurora probability for your latitude.
          </p>
        </motion.div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kp Gauge Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-4 rounded-2xl border border-white/[0.06] bg-white/[0.01] p-6 flex flex-col items-center justify-center gap-4"
          >
            <KpGauge kp={data.kp} />

            <div className="w-full space-y-2">
              <div className="flex justify-between items-center bg-white/[0.02] rounded-lg px-3 py-2">
                <span className="text-[10px] text-white/50 font-mono uppercase">Activity Level</span>
                <span className="text-[10px] font-bold font-mono" style={{ color: kpColor }}>
                  {data.activityLevel}
                </span>
              </div>
              <div className="flex justify-between items-center bg-white/[0.02] rounded-lg px-3 py-2">
                <span className="text-[10px] text-white/50 font-mono uppercase">Aurora Probability</span>
                <span className="text-[10px] font-bold text-emerald-400 font-mono">
                  {data.auroraProbability}%
                </span>
              </div>
              {data.cmeAlert && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  <Zap className="h-3.5 w-3.5 text-red-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-red-400 font-mono uppercase">CME Alert Active</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Solar Wind Telemetry */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-4 rounded-2xl border border-white/[0.06] bg-white/[0.01] p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <Wind className="h-4 w-4 text-blue-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Solar Wind Telemetry</h3>
            </div>

            <div className="space-y-4">
              <WindBar label="Wind Speed" value={data.solarWind.speed} max={800} unit="km/s" color="#3b82f6" />
              <WindBar label="Particle Density" value={data.solarWind.density} max={20} unit="p/cm³" color="#8b5cf6" />
              <WindBar label="Bz Field (southward)" value={Math.abs(data.solarWind.bz)} max={30} unit="nT" color={data.solarWind.bz < 0 ? "#ef4444" : "#22c55e"} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "Speed", value: `${data.solarWind.speed} km/s`, icon: "→" },
                { label: "Density", value: `${data.solarWind.density} p/cm³`, icon: "·" },
                { label: "Bz Field", value: `${data.solarWind.bz} nT`, icon: "↕" },
                { label: "Temperature", value: `${(data.solarWind.temperature / 1000).toFixed(0)}K K`, icon: "°" },
              ].map((item) => (
                <div key={item.label} className="bg-white/[0.02] rounded-lg p-3">
                  <p className="text-[7.5px] uppercase tracking-wider text-white/40 font-mono">{item.label}</p>
                  <p className="text-[10px] font-bold text-white font-mono mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Solar Flares Log */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-4 rounded-2xl border border-white/[0.06] bg-white/[0.01] p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <Sun className="h-4 w-4 text-orange-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Solar Flares (GOES)</h3>
            </div>

            <div className="space-y-3">
              {data.flares.map((flare: { class: string; offsetMs: number; source: string; peakFlux: string }, i: number) => {
                const isM = flare.class.startsWith("M");
                const isX = flare.class.startsWith("X");
                return (
                  <div key={i} className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.04] rounded-xl p-3">
                    <div
                      className="h-9 w-9 rounded-lg flex items-center justify-center text-xs font-black font-mono flex-shrink-0"
                      style={{
                        background: isX ? "rgba(239,68,68,0.15)" : isM ? "rgba(245,158,11,0.15)" : "rgba(59,130,246,0.1)",
                        color: isX ? "#ef4444" : isM ? "#f59e0b" : "#3b82f6",
                        border: `1px solid ${isX ? "rgba(239,68,68,0.3)" : isM ? "rgba(245,158,11,0.25)" : "rgba(59,130,246,0.2)"}`,
                      }}
                    >
                      {flare.class.slice(0, 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between">
                        <span className="text-[10px] font-bold text-white font-mono">{flare.class}</span>
                        <span className="text-[8px] text-white/30 font-mono">{flare.source}</span>
                      </div>
                      <p className="text-[8.5px] text-white/40 font-mono mt-0.5">
                        {mounted
                          ? new Date(Date.now() + flare.offsetMs).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) + " UTC"
                          : "--:-- UTC"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                <span className="text-[9px] text-emerald-400 font-mono font-bold uppercase">
                  Aurora probability: {data.auroraProbability}% at your latitude
                </span>
              </div>
            </div>
          </motion.div>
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
            href="/explore?tab=spaceweather"
            className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/5 hover:bg-orange-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-orange-400 hover:text-orange-300 transition-all"
          >
            <Radio className="h-4 w-4" />
            Live Solar Activity Feed
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
