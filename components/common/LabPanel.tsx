"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, ShieldAlert, Sparkles, Orbit, Radio, Compass, Users, Clock, ArrowDown, Download, Layers, Eye, RefreshCw, BarChart2, Telescope } from "lucide-react";

export type LabModuleType =
  | "iss"
  | "satellites"
  | "planets"
  | "constellations"
  | "score"
  | "deepspace"
  | "meteors"
  | "asteroids"
  | "spaceweather"
  | "nightsky"
  | "planner"
  | "cosmicstory";

interface LabPanelProps {
  module: LabModuleType;
  isOpen: boolean;
  onClose: () => void;
  lat?: number;
  lng?: number;
}

export function LabPanel({ module, isOpen, onClose, lat = 22.8067, lng = 86.2029 }: LabPanelProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("telemetry");

  // Fetch API data based on module type
  const fetchData = async () => {
    setLoading(true);
    try {
      let endpoint = "";
      if (module === "spaceweather") endpoint = `/api/space-weather?lat=${lat}&lng=${lng}`;
      else if (module === "asteroids") endpoint = "/api/asteroids";
      else if (module === "deepspace") endpoint = "/api/deep-space";
      else if (module === "planner") endpoint = `/api/planner?lat=${lat}&lng=${lng}`;
      else if (module === "score") endpoint = `/api/zenith-score?lat=${lat}&lng=${lng}`;
      else if (module === "iss") endpoint = "/api/iss?demo=true";
      else if (module === "satellites") endpoint = "/api/satellites?demo=true";
      else if (module === "planets") endpoint = "/api/planets?demo=true";
      else if (module === "constellations") endpoint = "/api/constellations?demo=true";
      else if (module === "cosmicstory") endpoint = `/api/story?lat=${lat}&lng=${lng}&demo=true`;

      if (endpoint) {
        const res = await fetch(endpoint);
        if (res.ok) {
          const json = await res.ok ? await res.json() : null;
          setData(json);
        }
      }
    } catch (e) {
      console.warn("Failed fetching lab panel data:", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [module, isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-4xl h-[85vh] rounded-2xl border border-white/[0.08] bg-slate-950/95 backdrop-blur-2xl shadow-[0_0_50px_rgba(59,130,246,0.15)] flex flex-col overflow-hidden text-white"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-slate-950/60">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <div>
                <h3 className="text-xs font-bold tracking-widest text-blue-400 uppercase font-mono">
                  {module === "deepspace" ? "DEEP SPACE MISSION CONTROL" : `${module} Laboratory`.toUpperCase()}
                </h3>
                <p className="text-[10px] text-white/40 font-mono mt-0.5">
                  ZENITH V2.0 // Lat: {lat.toFixed(4)}° Lng: {lng.toFixed(4)}°
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchData}
                disabled={loading}
                className="p-1.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-white/60 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/[0.02] border border-white/[0.06] hover:bg-red-500/20 hover:border-red-500/30 transition-colors group"
              >
                <X className="h-3.5 w-3.5 text-white/60 group-hover:text-red-400" />
              </button>
            </div>
          </div>

          {/* Workspace body */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Nav Tabs */}
            <div className="w-44 border-r border-white/[0.06] bg-slate-950/30 p-3 flex flex-col gap-1.5">
              <span className="text-[8px] uppercase tracking-wider text-white/30 font-bold px-2.5">
                ANALYSIS VIEWS
              </span>
              {[
                { id: "telemetry", label: "Real-time Telemetry", icon: Radio },
                { id: "visualizer", label: "Dynamic Metrics", icon: BarChart2 },
                { id: "cosmicstory", label: "Cosmic Chronicle", icon: Sparkles },
                { id: "obslog", label: "Observation Log", icon: Telescope },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[10px] font-semibold transition-all border ${activeTab === tab.id
                        ? "bg-blue-600/10 border-blue-500/30 text-blue-400"
                        : "border-transparent text-white/50 hover:bg-white/[0.02]"
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Right Display Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-950/20 zenith-scrollable">
              {activeTab === "cosmicstory" ? (
                <CosmicStoryTab module={module} lat={lat} lng={lng} />
              ) : activeTab === "obslog" ? (
                <ObservationLogTab />
              ) : (
                <ModuleContent module={module} data={data} loading={loading} activeTab={activeTab} />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// ── Inside tab: Cosmic Story ──
function CosmicStoryTab({ module, lat, lng }: { module: string; lat: number; lng: number }) {
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadStory = async () => {
      setLoading(true);
      try {
        let typeParam = "iss";
        if (module === "spaceweather") typeParam = "aurora";
        else if (module === "asteroids") typeParam = "asteroid";
        else if (module === "deepspace") typeParam = "deep-space";
        else if (module === "meteors") typeParam = "meteor";
        else if (module === "planets") typeParam = "planet";
        else if (module === "constellations") typeParam = "constellation";

        const res = await fetch(`/api/story?lat=${lat}&lng=${lng}&type=${typeParam}`);
        if (res.ok) {
          const data = await res.json();
          setStory(data.story);
        }
      } catch (e) {
        setStory("Failed loading cosmic narrative.");
      }
      setLoading(false);
    };
    loadStory();
  }, [module]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 gap-3">
        <RefreshCw className="h-6 w-6 text-blue-400 animate-spin" />
        <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
          Generating AI Cosmic Chronicle…
        </span>
      </div>
    );
  }

  return (
    <div className="prose prose-invert max-w-none font-sans leading-relaxed text-sm text-white/80 space-y-4">
      {story.split("\n\n").map((para, i) => {
        if (para.startsWith("###")) {
          return <h4 key={i} className="text-sm font-bold text-blue-400 uppercase tracking-wider font-mono border-b border-white/[0.08] pb-1.5 mt-4">{para.replace("###", "").trim()}</h4>;
        }
        return <p key={i}>{para}</p>;
      })}
    </div>
  );
}

// ── Inside tab: Main Module Content switcher ──
function ModuleContent({ module, data, loading, activeTab }: { module: LabModuleType; data: any; loading: boolean; activeTab: string }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-12">
        <RefreshCw className="h-6 w-6 text-blue-400 animate-spin" />
      </div>
    );
  }

  // ── 1. ISS Telemetry ──
  if (module === "iss") {
    const lat = data?.latitude || 0;
    const lng = data?.longitude || 0;
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          <StatBox label="ALTITUDE" value={`${(data?.altitude || 408).toFixed(1)} km`} icon={Layers} />
          <StatBox label="SPEED" value={`${(data?.velocity || 27600).toLocaleString()} km/h`} icon={Clock} />
          <StatBox label="INCLINATION" value="51.64°" icon={Orbit} />
          <StatBox label="VISIBILITY" value={data?.visibility || "Daylight"} icon={Eye} color="text-emerald-400" />
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
          <h4 className="text-xs font-bold text-white/80 uppercase tracking-wider font-mono mb-3">
            Astronauts Aboard ISS
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: "Kjell Lindgren", role: "Commander", agency: "NASA" },
              { name: "Bob Hines", role: "Flight Engineer", agency: "NASA" },
              { name: "Samantha Cristoforetti", role: "Mission Specialist", agency: "ESA" },
              { name: "Jessica Watkins", role: "Flight Engineer", agency: "NASA" },
            ].map((crew, idx) => (
              <div key={idx} className="flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-3 rounded-lg">
                <div>
                  <p className="text-[10px] font-bold text-white">{crew.name}</p>
                  <p className="text-[8px] text-white/40 mt-0.5">{crew.role}</p>
                </div>
                <span className="text-[8px] px-2 py-0.5 rounded bg-blue-600/10 border border-blue-500/20 text-blue-400 font-mono">
                  {crew.agency}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4 font-mono">
          <h4 className="text-xs font-bold text-white/80 uppercase tracking-wider mb-2">Live Orbital Coordinates</h4>
          <p className="text-[11px] text-white/60">Latitude: {lat.toFixed(4)}° // Longitude: {lng.toFixed(4)}°</p>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mt-3">
            <div className="h-full bg-blue-500" style={{ width: `${((lat + 90) / 180) * 100}%` }} />
          </div>
        </div>
      </div>
    );
  }

  // ── 2. Space Weather ──
  if (module === "spaceweather") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1 rounded-xl border border-white/[0.06] bg-white/[0.01] p-4 flex flex-col items-center justify-center">
            <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-wider font-mono">Kp Index Gauge</h4>
            <div className="relative flex items-center justify-center mt-4">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.04)" strokeWidth="8" fill="transparent" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="#ef4444"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={251}
                  strokeDashoffset={251 - (251 * (data?.kp || 3.6)) / 9}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-xl font-bold font-mono">{data?.kp || 3.6}</span>
                <p className="text-[7.5px] text-white/40 uppercase tracking-widest mt-0.5">KP Index</p>
              </div>
            </div>
            <span className="mt-3 text-[10px] px-2 py-0.5 rounded bg-red-600/10 border border-red-500/20 text-red-400 font-bold uppercase font-mono">
              {data?.activityLevel || "UNSETTLED"}
            </span>
          </div>

          <div className="col-span-2 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="SOLAR WIND SPEED" value={`${data?.solarWind?.speed || 462} km/s`} icon={Clock} />
              <StatBox label="DENSITY" value={`${data?.solarWind?.density || 5.8} p/cm³`} icon={Layers} />
              <StatBox label="Bz FIELD" value={`${data?.solarWind?.bz || -2.3} nT`} icon={Orbit} color="text-rose-400" />
              <StatBox label="AURORA LIKELIHOOD" value={`${data?.auroraProbability || 15}%`} icon={Sparkles} color="text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
          <h4 className="text-xs font-bold text-white/80 uppercase tracking-wider font-mono mb-3">
            Recent Solar Flares (GOES Primary)
          </h4>
          <div className="space-y-2">
            {(data?.flares || []).map((f: any, i: number) => (
              <div key={i} className="flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-3 rounded-lg font-mono text-[10px]">
                <span className="text-orange-400 font-bold">{f.class} Flare</span>
                <span className="text-white/60">{new Date(f.time).toLocaleTimeString()}</span>
                <span className="text-white/30">{f.source}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── 3. Asteroid Alert ──
  if (module === "asteroids") {
    return (
      <div className="space-y-6">
        <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest font-mono">
          UPCOMING CLOSE APPROACHES (30 DAYS)
        </h4>

        <div className="space-y-3">
          {(data || []).map((ast: any, idx: number) => (
            <div key={idx} className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold ${ast.hazardScore > 70 ? "bg-red-600/15 border border-red-500/30 text-red-400" : "bg-amber-600/10 border border-amber-500/20 text-amber-400"
                      }`}>
                      {ast.hazardScore > 70 ? "POTENTIALLY HAZARDOUS" : "WATCH LIST"}
                    </span>
                    <span className="text-xs font-bold text-white font-mono">{ast.name}</span>
                  </div>
                  <p className="text-[10px] text-white/40 mt-1 font-mono">
                    Approach Date: {ast.closeApproachDate} at {ast.closeApproachTime} &mdash; Magnitude: {ast.absoluteMagnitude}
                  </p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-xs font-bold text-white">{ast.missDistanceLd.toFixed(2)} LD</p>
                  <p className="text-[8px] text-white/40 uppercase mt-0.5">Miss Distance</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] border-t border-white/[0.04] pt-3 font-mono">
                <div>
                  <span className="text-white/40 block">Velocity</span>
                  <span className="text-white">{ast.velocityKms.toFixed(1)} km/s</span>
                </div>
                <div>
                  <span className="text-white/40 block">Diameter</span>
                  <span className="text-white">~{Math.round((ast.estimatedDiameterMinM + ast.estimatedDiameterMaxM) / 2)}m</span>
                </div>
                <div>
                  <span className="text-white/40 block">Scale equivalent</span>
                  <span className="text-blue-400">{ast.sizeComparison}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 4. Deep Space Explorer ──
  if (module === "deepspace") {
    return (
      <div className="space-y-6">
        <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest font-mono">
          INTERSTELLAR & DEEP SPACE TELEMETRY LOG
        </h4>

        <div className="space-y-3">
          {(data || []).map((m: any) => (
            <div key={m.id} className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{m.name}</span>
                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/60 font-mono">
                      {m.agency}
                    </span>
                  </div>
                  <p className="text-[9px] text-white/40 font-mono mt-1">Status: {m.status} &mdash; Target: {m.target}</p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-xs font-bold text-blue-400">{m.distanceEarthAu.toFixed(4)} AU</p>
                  <p className="text-[8.5px] text-white/40 uppercase">Heliocentric distance</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] border-t border-white/[0.04] pt-3 font-mono">
                <div>
                  <span className="text-white/40 block">Distance (km)</span>
                  <span className="text-white">{(m.distanceEarthKm / 1e9).toFixed(3)} B km</span>
                </div>
                <div>
                  <span className="text-white/40 block">One-way light delay</span>
                  <span className="text-amber-400">
                    {Math.floor(m.lightDelaySeconds / 3600)}h {Math.floor((m.lightDelaySeconds % 3600) / 60)}m
                  </span>
                </div>
                <div>
                  <span className="text-white/40 block">Recent discovery</span>
                  <span className="text-emerald-400 line-clamp-1">{m.recentDiscovery}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 5. Planner ──
  if (module === "planner") {
    const handleDownloadIcs = () => {
      window.open(`/api/planner?export=ics`, "_blank");
    };

    return (
      <div className="space-y-6 font-mono">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-xs font-bold text-white/80 uppercase">7-Day Observation Calendar</h4>
            <p className="text-[10px] text-white/40 mt-0.5">Optimal stargazing nights this week</p>
          </div>
          <button
            onClick={handleDownloadIcs}
            className="flex items-center gap-1.5 text-[9px] font-bold uppercase bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-white font-mono tracking-wider transition-colors"
          >
            <Download className="h-3 w-3" />
            Export Calendar (.ics)
          </button>
        </div>

        <div className="space-y-3">
          {(data?.days || []).map((day: any, idx: number) => (
            <div key={idx} className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-xs font-bold text-white">{day.dayName}</span>
                  <span className="text-[9px] text-white/40 ml-2">{day.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-white/60">Clouds: {day.cloudCover}%</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${day.score > 80 ? "bg-emerald-600/10 text-emerald-400" : day.score > 60 ? "bg-blue-600/10 text-blue-400" : "bg-red-600/10 text-red-400"
                    }`}>
                    {day.score} / 100
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-white/[0.04] pt-3">
                {day.targets.map((t: any, i: number) => (
                  <div key={i} className="flex justify-between text-[10px] py-1 bg-white/[0.01] px-2 rounded">
                    <span className="text-white/70">{t.name}</span>
                    <span className="text-white/40">{t.bestTime}</span>
                    <span className={`font-bold ${t.quality === "Ideal" ? "text-emerald-400" : t.quality === "Good" ? "text-blue-400" : "text-amber-400"
                      }`}>{t.quality}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 6. Zenith Score Breakdown ──
  if (module === "score") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center p-6 bg-white/[0.01] rounded-xl border border-white/[0.06]">
          <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest font-mono mb-2">READINESS OVERVIEW</h4>
          <span className="text-5xl font-extrabold font-mono text-blue-400">{data?.zenithScore || 85}</span>
          <p className="text-[11px] text-white/50 text-center max-w-md mt-3 font-mono leading-relaxed">
            {data?.interpretation || "Conditions are outstanding for general astronomical observations tonight."}
          </p>
        </div>

        <div className="space-y-3 font-mono text-[10px]">
          <h4 className="text-xs font-bold text-white/80 uppercase">Subcomponent Matrix</h4>
          {[
            { name: "ISS Overhead Visibility", val: data?.components?.issScore || 80 },
            { name: "Active Satellite Density", val: data?.components?.satelliteScore || 70 },
            { name: "Naked-Eye Brightness Index", val: 85 },
            { name: "Planetary Altitude Alignments", val: data?.components?.planetScore || 75 },
            { name: "Constellation Completeness", val: data?.components?.constellationScore || 80 },
            { name: "Open-Meteo Cloud Factor", val: data?.components?.weatherScore || 90 },
          ].map((comp, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between text-white/70">
                <span>{comp.name}</span>
                <span>{comp.val} / 100</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: `${comp.val}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Fallback default ──
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 gap-3 text-center">
      <Compass className="h-8 w-8 text-blue-400 animate-spin" />
      <span className="text-[10px] text-white/40 uppercase tracking-wider font-mono">
        Connecting to the satellite feed…
      </span>
      <p className="text-xs text-white/50 max-w-xs mt-2 font-mono">
        Connecting local observatory modules with real-time telescope calibration metrics.
      </p>
    </div>
  );
}

// ── Small Box Helper Component ──
function StatBox({ label, value, icon: Icon, color = "text-white" }: { label: string; value: string; icon: any; color?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-3 flex items-center gap-3">
      <div className="h-8 w-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-blue-400">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-[8px] uppercase tracking-wider text-white/40 font-mono leading-none">{label}</p>
        <p className={`text-xs font-bold font-mono leading-none mt-1.5 ${color}`}>{value}</p>
      </div>
    </div>
  );
}

// ── Inside tab: Observation Log ──
function ObservationLogTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/db/observations");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLogs(data.data);
        }
      }
    } catch (e) {
      console.warn("Failed fetching observation logs:", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleDeleteLog = async (id: number) => {
    try {
      const res = await fetch(`/api/db/observations?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setLogs((prev) => prev.filter((log) => log.id !== id));
      }
    } catch (e) {
      console.warn("Failed deleting log:", e);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 gap-3">
        <RefreshCw className="h-6 w-6 text-blue-400 animate-spin" />
        <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
          Loading logged observations…
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-mono">
      <div className="flex justify-between items-center border-b border-white/[0.08] pb-3">
        <div>
          <h4 className="text-xs font-bold text-white/80 uppercase">Observer Journal</h4>
          <p className="text-[10px] text-white/40 mt-0.5">Your recorded celestial observation history</p>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
          <p className="text-[10px] text-white/40 uppercase tracking-wider">No logged observations found</p>
          <p className="text-[9px] text-white/30 mt-1 max-w-xs mx-auto leading-relaxed">
            Use the &quot;Log&quot; button in the explorer&apos;s Telemetry Analyzer panel to save a sky log.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="rounded-xl border border-white/[0.06] bg-white/[0.01] p-4 flex flex-col gap-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold text-blue-400">{log.targetName}</span>
                  <span className="text-[8px] text-white/30 ml-2">
                    {new Date(log.observedAt).toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteLog(log.id)}
                  className="text-[8.5px] px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors uppercase font-bold"
                >
                  Delete
                </button>
              </div>

              <div className="text-[10px] text-white/70 bg-slate-950/40 p-2.5 rounded-lg border border-white/5 whitespace-pre-wrap leading-relaxed">
                {log.notes || "No notes recorded."}
              </div>

              {log.locationName && (
                <div className="text-[8px] text-slate-500 flex justify-between">
                  <span>Location: {log.locationName}</span>
                  <span>
                    Coords: {log.lat?.toFixed(2)}°, {log.lng?.toFixed(2)}°
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
