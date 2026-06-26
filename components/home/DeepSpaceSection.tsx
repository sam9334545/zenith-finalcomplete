"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Rocket, Radio, Globe, Clock, ArrowRight, Orbit } from "lucide-react";

const DEMO_MISSIONS = [
  {
    id: "voyager1",
    name: "Voyager 1",
    agency: "NASA",
    status: "Operational",
    statusColor: "#22c55e",
    target: "Interstellar Space",
    launchYear: 1977,
    distanceEarthAu: 163.7,
    distanceEarthKm: 2.449e10,
    lightDelaySeconds: 81630,
    speedKms: 17.0,
    recentDiscovery: "Plasma oscillations detected in interstellar medium",
    description: "Most distant human-made object, now in interstellar space",
    icon: "🛸",
  },
  {
    id: "jwst",
    name: "James Webb Space Telescope",
    agency: "NASA/ESA/CSA",
    status: "Operational",
    statusColor: "#22c55e",
    target: "L2 Lagrange Point",
    launchYear: 2021,
    distanceEarthAu: 0.01,
    distanceEarthKm: 1.5e6,
    lightDelaySeconds: 5,
    speedKms: 0.5,
    recentDiscovery: "Earliest galaxies at z>13, potential biosignatures in exoplanet K2-18b",
    description: "Infrared space observatory revolutionizing our view of the universe",
    icon: "🔭",
  },
  {
    id: "artemis",
    name: "Artemis Program",
    agency: "NASA",
    status: "Active Development",
    statusColor: "#3b82f6",
    target: "Lunar South Pole",
    launchYear: 2025,
    distanceEarthAu: 0.0026,
    distanceEarthKm: 384400,
    lightDelaySeconds: 1.28,
    speedKms: 1.0,
    recentDiscovery: "Water ice deposits confirmed at lunar south pole",
    description: "Next human lunar landing program, foundation for Mars",
    icon: "🌙",
  },
  {
    id: "new-horizons",
    name: "New Horizons",
    agency: "NASA",
    status: "Extended Mission",
    statusColor: "#f59e0b",
    target: "Kuiper Belt",
    launchYear: 2006,
    distanceEarthAu: 57.2,
    distanceEarthKm: 8.56e9,
    lightDelaySeconds: 28560,
    speedKms: 14.1,
    recentDiscovery: "First close flyby of Kuiper Belt Object Arrokoth",
    description: "First mission to Pluto, now exploring the Kuiper Belt",
    icon: "🚀",
  },
];

function LightDelayDisplay({ seconds }: { seconds: number }) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours === 0 && mins === 0) return <span>{secs}s</span>;
  if (hours === 0) return <span>{mins}m {secs}s</span>;
  return <span>{hours}h {mins}m</span>;
}

function DistanceBar({ au }: { au: number }) {
  // Log scale 0.001 to 200 AU
  const pct = Math.min(Math.log10(au + 0.001) / Math.log10(200) * 100, 100);
  return (
    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
        style={{ width: `${Math.max(pct, 3)}%` }}
      />
    </div>
  );
}

export function DeepSpaceSection() {
  const [data, setData] = useState(DEMO_MISSIONS);
  const [loading, setLoading] = useState(false);
  const [inView, setInView] = useState(false);
  const [activeMission, setActiveMission] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [stars] = useState(() =>
    Array.from({ length: 40 }, () => ({
      w: Math.random() * 1.5 + 0.3,
      top: Math.random() * 100,
      left: Math.random() * 100,
      opacity: Math.random() * 0.4 + 0.05,
    }))
  );
  const currentYear = mounted ? new Date().getFullYear() : 2025;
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
        const res = await fetch("/api/deep-space");
        if (res.ok) {
          const d = await res.json();
          if (Array.isArray(d) && d.length > 0) setData(d);
        }
      } catch { /* Use demo data */ }
      setLoading(false);
    };
    fetch_();
  }, [inView]);

  const mission = (data[activeMission] ?? data[0])!;

  return (
    <section
      id="missions"
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Starfield background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {stars.map((s, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: `${s.w}px`,
              height: `${s.w}px`,
              top: `${s.top}%`,
              left: `${s.left}%`,
              opacity: s.opacity,
            }}
          />
        ))}
        <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-blue-500/3 rounded-full blur-[200px]" />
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
            <span className="text-blue-400 font-bold text-xs tracking-widest uppercase">XI</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">DEEP SPACE EXPLORER</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
            Humanity&apos;s Ambassadors
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Beyond Our World
            </span>
          </h2>
          <p className="mt-4 text-sm text-white/50 max-w-lg">
            Real-time telemetry from our most distant spacecraft. Every number you see here 
            is the current position of hardware we launched into the cosmos.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Mission Selector */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3 space-y-2"
          >
            {data.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setActiveMission(i)}
                className={`w-full rounded-xl border p-3 flex items-center gap-3 text-left transition-all ${
                  activeMission === i
                    ? "border-blue-500/30 bg-blue-950/15"
                    : "border-white/[0.06] bg-white/[0.01] hover:border-white/[0.1]"
                }`}
              >
                <span className="text-xl">{m.icon}</span>
                <div className="min-w-0">
                  <p className={`text-[10px] font-bold truncate ${activeMission === i ? "text-blue-400" : "text-white"}`}>
                    {m.name}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="h-1.5 w-1.5 rounded-full" style={{ background: m.statusColor }} />
                    <p className="text-[8px] text-white/40 font-mono">{m.agency}</p>
                  </div>
                </div>
              </button>
            ))}
          </motion.div>

          {/* Mission Details */}
          <motion.div
            key={activeMission}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-9 space-y-4"
          >
            {/* Mission Header Card */}
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.01] p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{mission.icon}</span>
                    <div>
                      <h3 className="text-xl font-bold text-white">{mission.name}</h3>
                      <p className="text-[10px] text-white/50 mt-0.5">{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <span
                      className="text-[8px] px-2 py-0.5 rounded font-mono font-bold uppercase"
                      style={{
                        background: `${mission.statusColor}18`,
                        color: mission.statusColor,
                        border: `1px solid ${mission.statusColor}40`,
                      }}
                    >
                      {mission.status}
                    </span>
                    <span className="text-[8px] text-white/40 font-mono">
                      Launch: {mission.launchYear} · Target: {mission.target}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Telemetry Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Distance from Earth",
                  value: mission.distanceEarthAu > 1
                    ? `${mission.distanceEarthAu.toFixed(1)} AU`
                    : `${(mission.distanceEarthKm / 1e6).toFixed(3)} M km`,
                  sub: mission.distanceEarthAu > 1
                    ? `${(mission.distanceEarthKm / 1e9).toFixed(3)} B km`
                    : undefined,
                  icon: Globe,
                  color: "text-blue-400",
                },
                {
                  label: "One-way Light Delay",
                  value: "",
                  render: () => <LightDelayDisplay seconds={mission.lightDelaySeconds} />,
                  icon: Radio,
                  color: "text-amber-400",
                },
                {
                  label: "Speed",
                  value: `${mission.speedKms} km/s`,
                  sub: `${(mission.speedKms * 3600).toFixed(0)} km/h`,
                  icon: Rocket,
                  color: "text-emerald-400",
                },
                {
                  label: "Mission Age",
                  value: `${currentYear - mission.launchYear} years`,
                  sub: `Since ${mission.launchYear}`,
                  icon: Clock,
                  color: "text-purple-400",
                },
              ].map((stat, i) => (
                <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
                  <stat.icon className={`h-4 w-4 ${stat.color} mb-3`} />
                  <p className={`text-lg font-bold font-mono ${stat.color}`}>
                    {stat.render ? stat.render() : stat.value}
                  </p>
                  {stat.sub && <p className="text-[9px] text-white/30 font-mono mt-0.5">{stat.sub}</p>}
                  <p className="text-[8px] uppercase tracking-wider text-white/40 mt-2">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Distance Scale */}
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
              <div className="flex justify-between text-[8px] font-mono text-white/40 mb-2">
                <span>Earth (0 AU)</span>
                <span>→ {mission.name} ({mission.distanceEarthAu.toFixed(2)} AU)</span>
                <span>~200 AU</span>
              </div>
              <DistanceBar au={mission.distanceEarthAu} />
            </div>

            {/* Recent Discovery */}
            <div className="rounded-xl border border-emerald-500/10 bg-emerald-950/5 p-4">
              <div className="flex items-start gap-3">
                <Orbit className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[8px] uppercase tracking-widest text-emerald-400 font-mono font-bold mb-1">
                    Recent Scientific Discovery
                  </p>
                  <p className="text-[11px] text-white/70 leading-relaxed">{mission.recentDiscovery}</p>
                </div>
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
            href="/explore?tab=deepspace"
            className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-blue-400 hover:text-blue-300 transition-all"
          >
            <Rocket className="h-4 w-4" />
            Full Mission Control Center
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
