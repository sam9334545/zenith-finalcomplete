"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Calendar, Download, Clock, Star, ArrowRight, ChevronRight } from "lucide-react";

const DEMO_DAYS_TEMPLATE = [
  {
    dayName: "Tonight",
    dayOffset: 0,
    score: 88,
    cloudCover: 12,
    moonRise: "23:14",
    targets: [
      { name: "Jupiter", type: "Planet", bestTime: "22:30", quality: "Ideal", alt: "68°" },
      { name: "M42 (Orion Nebula)", type: "DSO", bestTime: "01:15", quality: "Ideal", alt: "72°" },
      { name: "Saturn", type: "Planet", bestTime: "21:45", quality: "Good", alt: "54°" },
    ],
  },
  {
    dayName: "Tomorrow",
    dayOffset: 1,
    score: 75,
    cloudCover: 25,
    moonRise: "23:58",
    targets: [
      { name: "M31 (Andromeda)", type: "DSO", bestTime: "21:00", quality: "Ideal", alt: "60°" },
      { name: "Mars", type: "Planet", bestTime: "02:30", quality: "Good", alt: "45°" },
      { name: "M45 (Pleiades)", type: "Cluster", bestTime: "20:45", quality: "Good", alt: "55°" },
    ],
  },
  {
    dayName: "Wednesday",
    dayOffset: 2,
    score: 62,
    cloudCover: 48,
    moonRise: "00:42",
    targets: [
      { name: "Milky Way Core", type: "DSO", bestTime: "01:00", quality: "Fair", alt: "35°" },
      { name: "Venus", type: "Planet", bestTime: "19:30", quality: "Good", alt: "28°" },
    ],
  },
  {
    dayName: "Thursday",
    dayOffset: 3,
    score: 91,
    cloudCover: 5,
    moonRise: "01:28",
    targets: [
      { name: "Jupiter", type: "Planet", bestTime: "22:00", quality: "Ideal", alt: "70°" },
      { name: "M42 (Orion Nebula)", type: "DSO", bestTime: "01:00", quality: "Ideal", alt: "74°" },
      { name: "NGC 2024 (Flame Neb.)", type: "DSO", bestTime: "01:30", quality: "Ideal", alt: "69°" },
      { name: "Saturn", type: "Planet", bestTime: "21:30", quality: "Ideal", alt: "58°" },
    ],
  },
];

type Quality = "Ideal" | "Good" | "Fair";

const qualityConfig: Record<Quality, { color: string; bg: string; border: string }> = {
  Ideal: { color: "text-emerald-400", bg: "bg-emerald-600/10", border: "border-emerald-500/25" },
  Good: { color: "text-blue-400", bg: "bg-blue-600/10", border: "border-blue-500/25" },
  Fair: { color: "text-amber-400", bg: "bg-amber-600/10", border: "border-amber-500/25" },
};

const typeColors: Record<string, string> = {
  Planet: "text-amber-400",
  DSO: "text-purple-400",
  Cluster: "text-blue-400",
};

export function ObservationPlannerSection() {
  const [selectedDay, setSelectedDay] = useState(0);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [demoDays, setDemoDays] = useState<any[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
    const computed = DEMO_DAYS_TEMPLATE.map((d) => ({
      ...d,
      date: new Date(Date.now() + d.dayOffset * 86400000).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    }));
    setDemoDays(computed);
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

  const day = demoDays[selectedDay] || DEMO_DAYS_TEMPLATE[selectedDay];

  const handleExportIcs = () => {
    window.open("/api/planner?export=ics", "_blank");
  };

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/3 w-[600px] h-[400px] bg-emerald-500/3 rounded-full blur-[120px]" />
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
              <span className="text-emerald-400 font-bold text-xs tracking-widest uppercase">IX</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">OBSERVATION PLANNER</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1]">
              Plan Your
              <br />
              <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Perfect Observation
              </span>
            </h2>
            <p className="mt-4 text-sm text-white/50 max-w-lg">
              AI-optimized observing windows for deep-sky objects, planets, and events. 
              Export to any calendar app with one click.
            </p>
          </div>

          <motion.button
            onClick={handleExportIcs}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="mt-6 lg:mt-0 inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-600/10 hover:bg-emerald-600/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-all"
          >
            <Download className="h-4 w-4" />
            Export 7-Day Calendar (.ics)
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Day Selector Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3 space-y-2"
          >
            {(demoDays.length > 0 ? demoDays : DEMO_DAYS_TEMPLATE).map((d: any, i) => (
              <button
                key={i}
                onClick={() => setSelectedDay(i)}
                className={`w-full rounded-xl border p-3 flex items-center justify-between text-left transition-all ${
                  selectedDay === i
                    ? "border-emerald-500/30 bg-emerald-950/15"
                    : "border-white/[0.06] bg-white/[0.01] hover:border-white/[0.1]"
                }`}
              >
                <div>
                  <p className={`text-xs font-bold ${selectedDay === i ? "text-emerald-400" : "text-white"}`}>
                    {d.dayName}
                  </p>
                  <p className="text-[8px] text-white/40 font-mono mt-0.5">{mounted ? d.date : "Loading..."}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="text-sm font-black font-mono"
                    style={{ color: d.score > 80 ? "#22c55e" : d.score > 60 ? "#3b82f6" : "#f59e0b" }}
                  >
                    {d.score}
                  </div>
                  <ChevronRight className={`h-3.5 w-3.5 transition-colors ${selectedDay === i ? "text-emerald-400" : "text-white/20"}`} />
                </div>
              </button>
            ))}
          </motion.div>

          {/* Observation Target List */}
          <motion.div
            key={selectedDay}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-9"
          >
            {/* Night Overview */}
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.01] p-5 mb-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "OBSERVATION SCORE", value: `${day.score}/100`, icon: Star, color: day.score > 80 ? "text-emerald-400" : day.score > 60 ? "text-blue-400" : "text-amber-400" },
                  { label: "CLOUD COVER", value: `${day.cloudCover}%`, icon: Calendar, color: day.cloudCover < 25 ? "text-emerald-400" : "text-amber-400" },
                  { label: "MOON RISE", value: day.moonRise, icon: Clock, color: "text-white" },
                  { label: "TARGETS", value: `${day.targets.length} objects`, icon: Star, color: "text-purple-400" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <p className="text-[8px] uppercase tracking-wider text-white/40 font-mono">{stat.label}</p>
                    <p className={`text-sm font-bold font-mono mt-1 ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Target Cards */}
            <div className="space-y-3">
              {day.targets.map((target: { name: string; type: string; bestTime: string; quality: string; alt: string }, i: number) => {
                const q = target.quality as Quality;
                const cfg = qualityConfig[q] || qualityConfig.Fair;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                        <Star className="h-4 w-4 text-white/60" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{target.name}</span>
                          <span className={`text-[8px] font-bold ${typeColors[target.type] || "text-white/60"}`}>
                            {target.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-[9px] text-white/40 font-mono">Best: {target.bestTime}</span>
                          <span className="text-[9px] text-white/40 font-mono">Alt: {target.alt}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`text-[9px] font-bold px-2.5 py-1 rounded-lg ${cfg.bg} border ${cfg.border} ${cfg.color} font-mono uppercase`}>
                      {target.quality}
                    </span>
                  </motion.div>
                );
              })}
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
            href="/explore?tab=planner"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-all"
          >
            <Calendar className="h-4 w-4" />
            Full Observation Planner
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
