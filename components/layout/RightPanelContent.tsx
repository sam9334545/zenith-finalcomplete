"use client";

/**
 * components/layout/RightPanelContent.tsx
 *
 * All right-panel mode content panels for the Zenith Explorer.
 * Renders telemetry, data grids, and cards based on the active mode.
 * Includes the Cosmic Story AI panel at the bottom.
 */

import React, { useState, useEffect, useMemo } from "react";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe2, Radio, Satellite, Stars, Flame, AlertTriangle,
  Telescope, Zap, Wind, Activity, RefreshCw, Sparkles,
  Brain, ChevronDown, AlertCircle, ExternalLink,
} from "lucide-react";
import type { ExplorerMode } from "./TopControlBar";
import { useCosmicStory } from "@/hooks/useCosmicStory";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

// ── Shared Telemetry Card ──────────────────────────────────────────────────

function TelCard({ label, value, unit, color = "text-cyan-400" }: {
  label: string; value: string | number; unit?: string; color?: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/4 p-3">
      <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">{label}</p>
      <p className={`text-lg font-bold font-mono mt-1 ${color}`}>
        {value}
        {unit && <span className="text-[10px] font-normal text-slate-500 ml-1">{unit}</span>}
      </p>
    </div>
  );
}

function SectionHeading({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-slate-400">{icon}</span>
      <span className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-semibold">{label}</span>
      <div className="flex-1 h-px bg-white/6" />
    </div>
  );
}

function LivePulse({ color = "bg-green-400" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${color} opacity-75`} />
      <span className={`relative inline-flex rounded-full h-2 w-2 ${color}`} />
    </span>
  );
}

// ── Earth Orbit Panel ──────────────────────────────────────────────────────

function EarthOrbitPanel({ lat, lng }: { lat: number; lng: number }) {
  const { simulatedMs } = useSimulationClock();
  const time = useMemo(() => new Date(simulatedMs), [simulatedMs]);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Globe2 className="h-3.5 w-3.5" />} label="Earth Orbit" />
      <div className="grid grid-cols-2 gap-2">
        <TelCard label="Observer Lat" value={lat.toFixed(4)} unit="°" color="text-blue-400" />
        <TelCard label="Observer Lng" value={lng.toFixed(4)} unit="°" color="text-blue-400" />
        <TelCard label="UTC Time" value={time.toISOString().slice(11, 19)} color="text-cyan-400" />
        <TelCard label="Julian Day" value={(2440587.5 + time.getTime() / 86400000).toFixed(3)} color="text-slate-300" />
      </div>

      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3">
        <div className="flex items-center gap-2 mb-2">
          <LivePulse color="bg-blue-400" />
          <span className="text-[10px] font-semibold text-blue-300 uppercase tracking-wider">Globe Status</span>
        </div>
        <div className="space-y-1.5">
          {["Earth Sphere", "Atmosphere Layer", "Cloud Cover", "Orbital Mesh"].map((item) => (
            <div key={item} className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">{item}</span>
              <span className="text-green-400 font-mono">ACTIVE</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/8 bg-white/3 p-3 space-y-1">
        <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-2">Orbital Statistics</p>
        {[
          { k: "Earth Radius", v: "6,371 km" },
          { k: "Escape Velocity", v: "11.2 km/s" },
          { k: "Day Length", v: "86,400 s" },
          { k: "Axial Tilt", v: "23.44°" },
        ].map(({ k, v }) => (
          <div key={k} className="flex justify-between text-[11px]">
            <span className="text-slate-500">{k}</span>
            <span className="text-slate-200 font-mono">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── ISS Tracking Panel ─────────────────────────────────────────────────────

function IssTrackingPanel({ onFollow, isFollowing }: { onFollow: () => void; isFollowing: boolean }) {
  const [issData, setIssData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/iss")
      .then(r => r.json())
      .then(data => setIssData(data))
      .catch(() => setIssData({
        latitude: 22.8067, longitude: 86.2029, altitude: 408,
        velocity: 27600, visibility: "daylight", crew: 7
      }));
  }, []);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Radio className="h-3.5 w-3.5" />} label="ISS Tracking" />

      <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <LivePulse color="bg-cyan-400" />
            <span className="text-xs font-bold text-cyan-300">ISS — LIVE</span>
          </div>
          <button
            onClick={onFollow}
            className={`text-[10px] px-2.5 py-1 rounded-lg border transition-all ${
              isFollowing
                ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-300"
                : "border-white/10 bg-white/5 text-slate-400 hover:text-cyan-300"
            }`}
          >
            {isFollowing ? "Following" : "Follow Cam"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <TelCard label="Altitude" value={issData?.altitude ?? "408"} unit="km" color="text-cyan-400" />
          <TelCard label="Velocity" value={issData?.velocity?.toLocaleString() ?? "27,600"} unit="km/h" color="text-cyan-300" />
          <TelCard label="Latitude" value={issData?.latitude?.toFixed(4) ?? "—"} unit="°" color="text-sky-400" />
          <TelCard label="Longitude" value={issData?.longitude?.toFixed(4) ?? "—"} unit="°" color="text-sky-400" />
        </div>
      </div>

      <div className="rounded-xl border border-white/8 bg-white/3 p-3 space-y-1.5">
        <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-2">Station Info</p>
        {[
          { k: "Crew", v: `${issData?.crew ?? 7} astronauts` },
          { k: "Orbit", v: "LEO / 51.6° incl" },
          { k: "Period", v: "~92.8 min" },
          { k: "Visibility", v: issData?.visibility ?? "daylight" },
        ].map(({ k, v }) => (
          <div key={k} className="flex justify-between text-[11px]">
            <span className="text-slate-500">{k}</span>
            <span className="text-slate-200">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Satellites Panel ───────────────────────────────────────────────────────

function SatellitesPanel({ lat, lng }: { lat: number; lng: number }) {
  const [sats, setSats] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/satellites?lat=${lat}&lng=${lng}`)
      .then(r => r.json())
      .then(d => setSats((d.satellites || d).slice(0, 8)))
      .catch(() => setSats([
        { name: "ISS (ZARYA)", alt: 408000, velocity: 27600 },
        { name: "NOAA-20", alt: 824000, velocity: 26600 },
        { name: "Sentinel-6A", alt: 1336000, velocity: 25200 },
      ]));
  }, [lat, lng]);

  const categories = ["Communication", "Navigation", "Weather", "Science", "EO", "Military"];

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Satellite className="h-3.5 w-3.5" />} label="Satellite Explorer" />

      <div className="flex flex-wrap gap-1">
        {categories.map(cat => (
          <span key={cat} className="text-[9px] px-2 py-0.5 rounded-full border border-sky-500/30 bg-sky-500/5 text-sky-400">
            {cat}
          </span>
        ))}
      </div>

      <div className="space-y-1.5">
        {sats.map((sat, i) => (
          <div key={i} className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/3 p-2.5 hover:bg-white/6 transition-colors">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-slate-100 truncate">{sat.name}</p>
              <p className="text-[9px] text-slate-500 font-mono">
                {sat.alt ? `${Math.round(sat.alt / 1000)} km` : "—"}
              </p>
            </div>
            <span className="text-[9px] font-mono text-sky-400">{sat.velocity ? `${(sat.velocity / 1000).toFixed(1)} km/s` : "—"}</span>
          </div>
        ))}
      </div>

      <TelCard label="Active Tracked" value={`${sats.length}+`} color="text-sky-400" />
    </div>
  );
}

// ── Planet Explorer Panel ──────────────────────────────────────────────────

function PlanetExplorerPanel({ lat, lng }: { lat: number; lng: number }) {
  const [planets, setPlanets] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/planets?lat=${lat}&lng=${lng}`)
      .then(r => r.json())
      .then(d => setPlanets(d.planets || d || []))
      .catch(() => setPlanets([
        { name: "Venus", magnitude: -3.9, distanceAu: 0.72, color: "#e5c158" },
        { name: "Mars", magnitude: 0.8, distanceAu: 1.52, color: "#f44336" },
        { name: "Jupiter", magnitude: -2.1, distanceAu: 5.2, color: "#ffb74d" },
      ]));
  }, [lat, lng]);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Globe2 className="h-3.5 w-3.5" />} label="Planet Explorer" />
      <div className="space-y-2">
        {planets.map((p) => (
          <div key={p.name} className="rounded-xl border border-white/8 bg-white/4 p-3 flex items-center gap-3">
            <div
              className="h-8 w-8 rounded-full flex-shrink-0 border-2"
              style={{ backgroundColor: `${p.color}25`, borderColor: `${p.color}60` }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-100">{p.name}</p>
              <p className="text-[10px] text-slate-500">{(p.distanceAu || 0).toFixed(3)} AU</p>
            </div>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full"
              style={{ color: p.color, backgroundColor: `${p.color}20` }}
            >
              mag {p.magnitude}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Constellation Panel ────────────────────────────────────────────────────

function ConstellationExplorerPanel({ lat, lng }: { lat: number; lng: number }) {
  const constellations = [
    { name: "Orion", abbr: "Ori", star: "Rigel", best: "January", score: 95 },
    { name: "Ursa Major", abbr: "UMa", star: "Alioth", best: "April", score: 85 },
    { name: "Cassiopeia", abbr: "Cas", star: "Schedar", best: "November", score: 90 },
    { name: "Cygnus", abbr: "Cyg", star: "Deneb", best: "September", score: 80 },
    { name: "Leo", abbr: "Leo", star: "Regulus", best: "April", score: 75 },
  ];

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Stars className="h-3.5 w-3.5" />} label="Constellations" />
      <div className="space-y-2">
        {constellations.map((c) => (
          <div key={c.name} className="rounded-xl border border-purple-500/15 bg-purple-500/5 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold text-purple-300">{c.name}</span>
              <span className="text-[9px] font-mono text-purple-500">{c.abbr}</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>α: {c.star}</span>
              <span>Best: {c.best}</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-white/5">
              <div className="h-full rounded-full bg-purple-500" style={{ width: `${c.score}%` }} />
            </div>
            <p className="text-[9px] text-slate-600 mt-0.5 text-right">{c.score}% visibility</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Meteor Activity Panel ──────────────────────────────────────────────────

function MeteorActivityPanel() {
  const showers = [
    { name: "Perseids", peak: "Aug 12", zhr: 100, radiant: "Perseus", active: false },
    { name: "Geminids", peak: "Dec 14", zhr: 150, radiant: "Gemini", active: false },
    { name: "Leonids", peak: "Nov 17", zhr: 20, radiant: "Leo", active: false },
    { name: "Quadrantids", peak: "Jan 3", zhr: 120, radiant: "Boötes", active: true },
    { name: "Eta Aquariids", peak: "May 6", zhr: 60, radiant: "Aquarius", active: false },
  ];

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Flame className="h-3.5 w-3.5" />} label="Meteor Activity" />
      <div className="space-y-2">
        {showers.map((s) => (
          <div
            key={s.name}
            className={`rounded-xl border p-3 ${
              s.active
                ? "border-orange-500/30 bg-orange-500/5"
                : "border-white/6 bg-white/3"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-sm font-bold ${s.active ? "text-orange-300" : "text-slate-300"}`}>
                {s.name}
              </span>
              {s.active && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-semibold uppercase">Active</span>}
            </div>
            <div className="grid grid-cols-3 gap-1 text-[10px] text-slate-400">
              <span>Peak: {s.peak}</span>
              <span>ZHR: {s.zhr}/h</span>
              <span>⭑ {s.radiant}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Asteroid Watch Panel ───────────────────────────────────────────────────

function AsteroidWatchPanel() {
  const [asteroids, setAsteroids] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/asteroids")
      .then(r => r.json())
      .then(d => setAsteroids((d.asteroids || d || []).slice(0, 5)))
      .catch(() => setAsteroids([
        { name: "2024 YR4", missDistanceKm: 268400, missDistanceLd: 0.7, velocityKms: 18.3, isPotentiallyHazardous: true, hazardScore: 78 },
        { name: "2026 AB3", missDistanceKm: 1612000, missDistanceLd: 4.2, velocityKms: 12.1, isPotentiallyHazardous: true, hazardScore: 61 },
      ]));
  }, []);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<AlertTriangle className="h-3.5 w-3.5" />} label="Asteroid Watch" />
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-3 mb-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-400" />
          <span className="text-xs font-semibold text-red-300">Near-Earth Objects</span>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">
          {asteroids.filter(a => a.isPotentiallyHazardous).length} PHAs detected in next 7 days.
        </p>
      </div>
      <div className="space-y-2">
        {asteroids.map((a, i) => (
          <div
            key={i}
            className={`rounded-xl border p-2.5 ${
              a.isPotentiallyHazardous ? "border-red-500/25 bg-red-500/5" : "border-white/6 bg-white/3"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[11px] font-bold ${a.isPotentiallyHazardous ? "text-red-300" : "text-slate-200"}`}>
                {a.name}
              </span>
              <span className="text-[9px] font-mono text-slate-400">{(a.missDistanceLd || 0).toFixed(1)} LD</span>
            </div>
            <div className="text-[10px] text-slate-500 flex gap-3">
              <span>{(a.missDistanceKm / 1000).toFixed(0)}k km</span>
              <span>{(a.velocityKms || 0).toFixed(1)} km/s</span>
            </div>
            <div className="mt-1.5 h-1 rounded-full bg-white/5">
              <div
                className={`h-full rounded-full ${a.isPotentiallyHazardous ? "bg-red-500" : "bg-amber-500"}`}
                style={{ width: `${a.hazardScore || 20}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Deep Space Panel ───────────────────────────────────────────────────────

function DeepSpaceMissionsPanel() {
  const [missions, setMissions] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/deep-space")
      .then(r => r.json())
      .then(d => setMissions(d.missions || d || []))
      .catch(() => setMissions([
        { name: "Voyager 1", distanceEarthAu: 162.7, lightDelaySeconds: 81284, status: "Active", agency: "NASA" },
        { name: "JWST", distanceEarthAu: 0.01, lightDelaySeconds: 5.0, status: "Active", agency: "NASA/ESA/CSA" },
      ]));
  }, []);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Telescope className="h-3.5 w-3.5" />} label="Deep Space Missions" />
      <div className="space-y-2">
        {missions.map((m) => {
          const delay = m.lightDelaySeconds < 60
            ? `${m.lightDelaySeconds.toFixed(0)}s`
            : m.lightDelaySeconds < 3600
              ? `${(m.lightDelaySeconds / 60).toFixed(1)} min`
              : `${(m.lightDelaySeconds / 3600).toFixed(1)} hr`;
          return (
            <div key={m.id || m.name} className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[11px] font-bold text-indigo-300">{m.name}</span>
                <span className="text-[9px] text-green-400 font-semibold">{m.status}</span>
              </div>
              <div className="text-[10px] text-slate-400 space-y-0.5">
                <div className="flex justify-between"><span>Distance</span><span className="font-mono">{(m.distanceEarthAu || 0).toFixed(4)} AU</span></div>
                <div className="flex justify-between"><span>Light Delay</span><span className="font-mono text-amber-400">{delay}</span></div>
                <div className="flex justify-between"><span>Agency</span><span>{m.agency}</span></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Space Weather Panel ────────────────────────────────────────────────────

function SpaceWeatherPanel() {
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    fetch("/api/space-weather")
      .then(r => r.json())
      .then(d => setWeather(d))
      .catch(() => setWeather({
        kp: 3.6, activityLevel: "Unsettled",
        solarWind: { speed: 462, density: 5.8, bz: -2.3 },
        flares: [{ class: "M1.4", source: "AR3664" }],
        description: "Geomagnetic activity unsettled.",
      }));
  }, []);

  const kpColor = !weather ? "text-slate-400"
    : weather.kp >= 7 ? "text-red-400"
    : weather.kp >= 5 ? "text-orange-400"
    : weather.kp >= 4 ? "text-amber-400"
    : "text-green-400";

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Zap className="h-3.5 w-3.5" />} label="Space Weather" />
      <div className="grid grid-cols-2 gap-2">
        <TelCard label="Kp Index" value={weather?.kp?.toFixed(1) ?? "—"} color={kpColor} />
        <TelCard label="Activity" value={weather?.activityLevel ?? "—"} color={kpColor} />
        <TelCard label="Solar Wind" value={weather?.solarWind?.speed?.toFixed(0) ?? "—"} unit="km/s" color="text-amber-400" />
        <TelCard label="Bz (nT)" value={weather?.solarWind?.bz?.toFixed(1) ?? "—"} unit="nT" color="text-sky-400" />
      </div>
      {weather?.flares?.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
          <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-2">Recent Flares</p>
          {weather.flares.slice(0, 3).map((f: any, i: number) => (
            <div key={i} className="flex justify-between text-[11px] text-slate-300">
              <span className="text-amber-400 font-mono font-bold">{f.class}</span>
              <span className="text-slate-500">{f.source}</span>
            </div>
          ))}
        </div>
      )}
      <p className="text-[10px] text-slate-500 leading-relaxed">{weather?.description}</p>
    </div>
  );
}

// ── Aurora Forecast Panel ──────────────────────────────────────────────────

function AuroraForecastPanel({ lat }: { lat: number }) {
  const [weather, setWeather] = useState<any>(null);
  useEffect(() => {
    fetch("/api/space-weather")
      .then(r => r.json())
      .then(d => setWeather(d))
      .catch(() => setWeather({ kp: 3.6, auroraProbability: 12, forecast: [] }));
  }, []);

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Wind className="h-3.5 w-3.5" />} label="Aurora Forecast" />
      <div className="grid grid-cols-2 gap-2">
        <TelCard label="Kp Index" value={weather?.kp?.toFixed(1) ?? "—"} color="text-green-400" />
        <TelCard label="Aurora Prob" value={`${weather?.auroraProbability ?? 0}%`} color="text-green-400" />
      </div>

      <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-semibold text-green-300 uppercase tracking-wider">Aurora Oval</span>
          <span className="text-[9px] text-slate-500">Boundary: ~{Math.max(45, 67 - (weather?.kp ?? 2.5) * 2.4).toFixed(0)}° lat</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 mb-2">
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-500"
            style={{ width: `${weather?.auroraProbability ?? 0}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          {(weather?.auroraProbability ?? 0) > 30
            ? "Aurora likely visible at your latitude tonight!"
            : lat > 55
              ? "Low aurora probability. Check back during high Kp periods."
              : "Aurora not visible from mid-latitudes at current Kp."}
        </p>
      </div>

      {weather?.forecast?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Kp Forecast</p>
          {weather.forecast.slice(0, 4).map((f: any, i: number) => (
            <div key={i} className="flex items-center gap-2 text-[10px]">
              <span className="text-slate-500 w-16 flex-shrink-0">
                {new Date(f.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              <div className="flex-1 h-1 bg-white/5 rounded-full">
                <div className="h-full rounded-full bg-green-500" style={{ width: `${(f.kp / 9) * 100}%` }} />
              </div>
              <span className="text-green-400 font-mono">{f.kp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Cosmic Story AI Panel ─────────────────────────────────────────────────

interface CosmicStoryPanelProps {
  activeMode: ExplorerMode;
}

const MODE_TO_STORY_TYPE: Partial<Record<ExplorerMode, string>> = {
  iss: "iss",
  planets: "planet",
  meteors: "meteor",
  satellites: "satellite",
  constellations: "constellation",
  aurora: "aurora",
  asteroids: "asteroid",
  "deep-space": "deep-space",
};

export function CosmicStoryPanel({ activeMode }: CosmicStoryPanelProps) {
  const { lat, lng, locationName } = useObserverLocation();
  const { simulatedMs } = useSimulationClock();
  const [provider, setProvider] = useState<"auto" | "groq" | "anthropic">("auto");
  const storyType = MODE_TO_STORY_TYPE[activeMode];

  const { data, isLoading, isError, error, refetch, isFetching } = useCosmicStory(
    lat, lng, locationName, provider, storyType, simulatedMs
  );

  return (
    <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
          <span className="text-[10px] uppercase tracking-[0.25em] text-purple-400 font-semibold">Cosmic Story AI</span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Provider selector */}
          <select
            value={provider}
            onChange={e => setProvider(e.target.value as any)}
            className="text-[9px] bg-transparent border border-white/10 rounded-md px-1.5 py-0.5 text-slate-400 outline-none cursor-pointer"
          >
            <option value="auto">Auto</option>
            <option value="groq">Groq</option>
            <option value="anthropic">Anthropic</option>
          </select>
          <button
            onClick={() => refetch()}
            disabled={isLoading || isFetching}
            className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-500 hover:text-purple-300 transition-colors disabled:opacity-40"
            title="Regenerate"
          >
            <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin text-purple-400" : ""}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0.75, 1, 0.85].map((w, i) => (
            <div key={i} className="h-3 rounded bg-white/5 animate-pulse" style={{ width: `${w * 100}%` }} />
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-2">
          <p className="text-[10px] text-red-400 font-semibold">Narrator Offline</p>
          <p className="text-[9px] text-slate-500 mt-0.5">{error?.message || "Check connection"}</p>
        </div>
      ) : (
        <div className="text-[10px] text-slate-300 leading-relaxed space-y-2 max-h-48 overflow-y-auto">
          {data?.story.split("\n\n").map((para, i) => {
            if (para.startsWith("###")) {
              return (
                <p key={i} className="font-bold text-purple-300 text-[11px]">
                  {para.replace("###", "").trim()}
                </p>
              );
            }
            return <p key={i}>{para}</p>;
          })}
        </div>
      )}

      {storyType && (
        <div className="flex items-center gap-1">
          <Brain className="h-2.5 w-2.5 text-purple-500" />
          <span className="text-[8px] text-purple-500 uppercase tracking-widest">Topic: {storyType}</span>
        </div>
      )}
    </div>
  );
}

// ── Master Right Panel Content ─────────────────────────────────────────────

interface RightPanelContentProps {
  activeMode: ExplorerMode;
  onFollowIss?: () => void;
  isFollowingIss?: boolean;
}

export function RightPanelContent({
  activeMode,
  onFollowIss,
  isFollowingIss = false,
}: RightPanelContentProps) {
  const { lat, lng } = useObserverLocation();

  const renderPanel = () => {
    switch (activeMode) {
      case "earth":          return <EarthOrbitPanel lat={lat} lng={lng} />;
      case "iss":            return <IssTrackingPanel onFollow={onFollowIss ?? (() => {})} isFollowing={isFollowingIss} />;
      case "satellites":     return <SatellitesPanel lat={lat} lng={lng} />;
      case "planets":        return <PlanetExplorerPanel lat={lat} lng={lng} />;
      case "constellations": return <ConstellationExplorerPanel lat={lat} lng={lng} />;
      case "meteors":        return <MeteorActivityPanel />;
      case "asteroids":      return <AsteroidWatchPanel />;
      case "deep-space":     return <DeepSpaceMissionsPanel />;
      case "space-weather":  return <SpaceWeatherPanel />;
      case "aurora":         return <AuroraForecastPanel lat={lat} />;
      default:               return <EarthOrbitPanel lat={lat} lng={lng} />;
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Main mode panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="flex-1 min-h-0 overflow-y-auto"
        >
          {renderPanel()}
        </motion.div>
      </AnimatePresence>

      {/* Cosmic Story AI — always visible at bottom */}
      <div className="flex-shrink-0">
        <CosmicStoryPanel activeMode={activeMode} />
      </div>
    </div>
  );
}
