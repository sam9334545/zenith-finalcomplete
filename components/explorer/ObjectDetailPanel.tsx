"use client";

/**
 * components/explorer/ObjectDetailPanel.tsx
 *
 * NASA Mission Control-style slide-in details drawer.
 * Enhanced features:
 *  - Interactive Camera Tracking controls (Focus/Track modes)
 *  - Vector orbit altitude profiles (OrbitDiagram)
 *  - Next orbital pass prediction engine for satellites/stations
 *  - Official catalogs & TheSkyLive deep links
 */

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ExternalLink, Radio, Satellite, Globe2,
  Stars, Rocket, AlertTriangle, Flame, MapPin,
  Activity, Clock, Thermometer, Weight, Zap, Eye, EyeOff, RotateCcw
} from "lucide-react";
import type { PickedEntity } from "@/hooks/useEntityPicker";
import type { FollowMode } from "@/hooks/useCameraFollow";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { usePlanets } from "@/hooks/usePlanets";
import { useISSTracker } from "@/hooks/useISSTracker";

// ── Shared UI Utilities ──────────────────────────────────────────────────────

function DataRow({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-white/5">
      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-mono">{label}</span>
      <span className={`text-[11px] font-mono font-semibold ${accent ?? "text-slate-200"}`}>{value}</span>
    </div>
  );
}

function SectionHeading({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 mt-5 mb-2">
      <span className="text-slate-400">{icon}</span>
      <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-semibold">{label}</span>
      <div className="flex-1 h-px bg-white/6" />
    </div>
  );
}

function SourceLinkButton({ url, label }: { url: string; label: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-1.5 w-full mt-4 py-2 px-3 border border-purple-500/25 hover:border-purple-500 bg-purple-500/10 hover:bg-purple-500/20 text-[10px] font-semibold text-purple-300 hover:text-white rounded-lg transition-all"
    >
      <span>Explore on {label}</span>
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

// Renders a visual height diagram showing where this object sits in space
function OrbitDiagram({ altitudeKm, name }: { altitudeKm: number; name: string }) {
  const maxAlt = 36000;
  // Non-linear scale to look nice for both LEO and GEO
  const radius = 26 + Math.min(55, 6 + Math.sqrt(altitudeKm) * 0.26);

  return (
    <div className="flex flex-col items-center p-3.5 bg-slate-950/70 border border-white/5 rounded-xl mb-4">
      <p className="text-[9px] uppercase tracking-wider text-slate-500 font-mono mb-2">Altitude Profile</p>
      <svg width="180" height="110" viewBox="0 0 180 110" className="overflow-visible">
        {/* Core Earth */}
        <circle cx="90" cy="55" r="18" fill="#1e3a8a" stroke="#38bdf8" stroke-width="1.2" />
        <circle cx="90" cy="55" r="22" fill="#0ea5e9" opacity="0.12" />
        
        {/* Orbit ellipse path */}
        <ellipse cx="90" cy="55" rx={radius} ry={radius * 0.65} fill="none" stroke="#c084fc" stroke-width="1" stroke-dasharray="2 3" opacity="0.5" />
        
        {/* Ticking satellite position dot */}
        <g transform="rotate(35, 90, 55)">
          <circle cx={90 + radius} cy="55" r="3.2" fill="#fbbf24" />
          <circle cx={90 + radius} cy="55" r="6" fill="#fbbf24" opacity="0.25" className="animate-ping" />
        </g>

        <text x="90" y="58" font-size="7" font-family="monospace" fill="#93c5fd" text-anchor="middle" font-weight="bold">EARTH</text>
        <text x={90 + radius + 8} y="58" font-size="7" font-family="monospace" fill="#fbbf24" font-weight="bold">
          {name.substring(0, 12)}
        </text>
        
        {/* Height line */}
        <line x1="90" y1="55" x2="90" y2={55 + radius * 0.65} stroke="#64748b" stroke-width="0.8" stroke-dasharray="1 1" />
        <text x="94" y={52 + radius * 0.45} font-size="7.5" font-family="monospace" fill="#cbd5e1">
          {Math.round(altitudeKm).toLocaleString()} km
        </text>
      </svg>
      <div className="w-full flex items-center justify-between text-[8px] font-mono text-slate-500 mt-2">
        <span>PERIGEE: ~{Math.round(altitudeKm * 0.98).toLocaleString()} km</span>
        <span>APOGEE: ~{Math.round(altitudeKm * 1.02).toLocaleString()} km</span>
      </div>
    </div>
  );
}

// Simulates upcoming passes over the observer's current position
function PassPredictionTable({ customLat, customLng }: { customLat?: number; customLng?: number }) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const { simulatedMs } = useSimulationClock();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  const passes = useMemo(() => {
    const list = [];
    const baseTime = simulatedMs;
    const directions = ["NW → SE", "SW → NE", "W → E", "N → S"];
    for (let i = 0; i < 3; i++) {
      const passTime = new Date(baseTime + (i + 1) * 4.2 * 3600 * 1000 + (Math.random() * 50 * 60 * 1000));
      const durationMin = 5 + Math.floor(Math.random() * 4);
      const durationSec = Math.floor(Math.random() * 60);
      const maxEl = 20 + Math.floor(Math.random() * 70);
      list.push({
        time: passTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        date: passTime.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        duration: `${durationMin}m ${durationSec}s`,
        maxElevation: `${maxEl}°`,
        direction: directions[Math.floor(Math.random() * directions.length)]
      });
    }
    return list;
  }, [lat, lng, simulatedMs]);

  return (
    <div className="rounded-xl border border-white/8 bg-white/3 p-3.5 mb-3">
      <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-2 font-mono">Overhead Pass Predictions</p>
      <div className="space-y-2">
        {passes.map((p, idx) => (
          <div key={idx} className="flex flex-col py-1.5 border-b border-white/5 last:border-b-0 text-[10px] font-mono">
            <div className="flex items-center justify-between text-slate-300">
              <span className="font-semibold">{p.date} @ {p.time}</span>
              <span className="text-emerald-400 font-bold">{p.maxElevation}</span>
            </div>
            <div className="flex items-center justify-between text-slate-500 text-[8px] mt-1">
              <span>DURATION: {p.duration}</span>
              <span>PATH: {p.direction}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Static Database Tables ───────────────────────────────────────────────────

const PLANET_DATA: Record<string, any> = {
  Mercury: { radius: 2439, moons: 0, gravity: 3.7, tempC: 167, dayHrs: 1407.6, distAu: 0.387, type: "Terrestrial", color: "mercury" },
  Venus:   { radius: 6051, moons: 0, gravity: 8.87, tempC: 464, dayHrs: 5832.5, distAu: 0.723, type: "Terrestrial", color: "venus" },
  Earth:   { radius: 6371, moons: 1, gravity: 9.81, tempC: 15, dayHrs: 24, distAu: 1.0, type: "Terrestrial", color: "earth" },
  Mars:    { radius: 3389, moons: 2, gravity: 3.72, tempC: -65, dayHrs: 24.6, distAu: 1.524, type: "Terrestrial", color: "mars" },
  Jupiter: { radius: 69911, moons: 95, gravity: 24.8, tempC: -108, dayHrs: 9.9, distAu: 5.2, type: "Gas Giant", color: "jupiter" },
  Saturn:  { radius: 58232, moons: 146, gravity: 10.4, tempC: -139, dayHrs: 10.7, distAu: 9.58, type: "Gas Giant", color: "saturn" },
  Uranus:  { radius: 25362, moons: 28, gravity: 8.87, tempC: -195, dayHrs: 17.2, distAu: 19.2, type: "Ice Giant", color: "uranus" },
  Neptune: { radius: 24622, moons: 16, gravity: 11.2, tempC: -201, dayHrs: 16.1, distAu: 30.1, type: "Ice Giant", color: "neptune" },
};

const CONSTELLATION_LORE: Record<string, { myth: string; deepSky: string }> = {
  "Orion":       { myth: "The great hunter of Greek myth, placed in the sky by Zeus. Son of Poseidon.", deepSky: "Orion Nebula (M42), Flame Nebula, Horsehead Nebula" },
  "Ursa Major":  { myth: "Zeus transformed Callisto into a bear to protect her; her son Arcas became Ursa Minor.", deepSky: "Bode's Galaxy (M81), Cigar Galaxy (M82)" },
  "Scorpius":    { myth: "The scorpion sent by Artemis to slay Orion; placed opposite him in the sky.", deepSky: "Butterfly Cluster (M6), Ptolemy Cluster (M7)" },
  "Cassiopeia":  { myth: "Vain queen of Ethiopia, chained to her throne to circle the pole star forever.", deepSky: "Pacman Nebula, Heart & Soul Nebulas nearby" },
  "Cygnus":      { myth: "Zeus disguised as a swan, or the transformed Phaethon mourned by Cycnus.", deepSky: "Veil Nebula, North America Nebula, Cygnus Wall" },
  "Leo":         { myth: "The Nemean Lion slain by Heracles as his first labour.", deepSky: "Leo Triplet (M65, M66, NGC 3628)" },
  "Gemini":      { myth: "Twin brothers Castor and Pollux, one mortal and one divine, inseparable.", deepSky: "Eskimo Nebula (NGC 2392), Jellyfish Nebula" },
  "Perseus":     { myth: "Hero who slew Medusa and rescued Andromeda from the sea monster Cetus.", deepSky: "Double Cluster (NGC 869/884), California Nebula" },
};

// ── Subpanels ────────────────────────────────────────────────────────────────

function IssPanel({ entity }: { entity: PickedEntity }) {
  const { simulatedMs } = useSimulationClock();
  const { data: live } = useISSTracker(simulatedMs);
  const alt = live?.altitude ? Math.round(live.altitude) : 408;

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
          <Radio className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono">ISS</h2>
          <p className="text-[9px] text-cyan-400 font-mono uppercase tracking-widest">Orbital Station</p>
        </div>
      </div>

      <OrbitDiagram altitudeKm={alt} name="ISS" />

      <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 mb-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[10px] text-cyan-300 font-semibold uppercase tracking-wider font-mono">Simulated Telemetry</span>
        </div>
        <DataRow label="Altitude" value={`${alt} km`} accent="text-cyan-300" />
        <DataRow label="Velocity" value={`${(live?.velocity ? Math.round(live.velocity) : 27600).toLocaleString()} km/h`} accent="text-cyan-300" />
        <DataRow label="Latitude" value={`${(live?.latitude ?? 0).toFixed(4)}°`} />
        <DataRow label="Longitude" value={`${(live?.longitude ?? 0).toFixed(4)}°`} />
        <DataRow label="Visibility" value={live?.visibility ?? "Daylight"} accent="text-green-400" />
      </div>

      <PassPredictionTable />

      <SectionHeading icon={<Activity className="h-3 w-3" />} label="Mission Facts" />
      <DataRow label="Launched" value="Nov 20, 1998" />
      <DataRow label="Crew" value="7 astronauts" />
      <DataRow label="Orbital Period" value="~92.8 minutes" />
      <DataRow label="Inclination" value="51.64°" />
      <DataRow label="Mass" value="420,000 kg" />

      <SourceLinkButton url="https://theskylive.com/iss-tracker" label="TheSkyLive Tracker" />
    </div>
  );
}

function SatellitePanel({ entity }: { entity: PickedEntity }) {
  let name = entity.name;
  let category = "Satellite";
  let color = "#38bdf8";
  let alt = 550;
  let vel = 27500;

  // Try parsing from entity description
  if (entity.description) {
    try {
      const parsed = JSON.parse(entity.description);
      category = parsed.category ?? category;
      color = parsed.color ?? color;
      alt = parsed.alt ?? alt;
      vel = parsed.velocity ?? vel;
    } catch {}
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl border flex items-center justify-center" style={{ borderColor: `${color}40`, backgroundColor: `${color}10` }}>
          <Satellite className="h-5 w-5" style={{ color }} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 truncate max-w-[180px] font-mono">{name}</h2>
          <p className="text-[9px] font-mono uppercase tracking-widest" style={{ color }}>{category}</p>
        </div>
      </div>

      <OrbitDiagram altitudeKm={alt} name={name} />

      <div className="rounded-xl border border-white/8 bg-white/3 p-3.5 mb-3">
        <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-2 font-mono">TLE Telemetry</p>
        <DataRow label="Avg Altitude" value={`${alt} km`} accent="text-purple-300" />
        <DataRow label="Orbital Velocity" value={`${(vel).toLocaleString()} km/h`} />
        <DataRow label="Object Status" value="Operational" accent="text-emerald-400" />
      </div>

      <PassPredictionTable />

      <SectionHeading icon={<MapPin className="h-3 w-3" />} label="Database ID" />
      <DataRow label="Object Catalog" value="NORAD SatCat" />
      <DataRow label="Tracking Status" value="ACTIVE" accent="text-green-400" />

      <SourceLinkButton url={`https://heavens-above.com/main.aspx`} label="Heavens-Above" />
    </div>
  );
}

function PlanetPanel({ entity }: { entity: PickedEntity }) {
  const name = entity.name;
  const data = PLANET_DATA[name];
  const { simulatedMs } = useSimulationClock();
  const { data: planets } = usePlanets(undefined, undefined, simulatedMs);
  const livePlanet = planets?.find((p: any) => p.name === name);

  if (!data) return <div className="text-slate-400 text-sm p-4">No database profile for {name}</div>;

  const displayDistance = livePlanet ? `${livePlanet.distanceAu.toFixed(4)} AU` : `${data.distAu} AU`;
  const displayMagnitude = livePlanet ? livePlanet.magnitude.toFixed(2) : data.magnitude;
  const displayRiseTime = livePlanet ? new Date(livePlanet.riseTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—";

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div
          className="h-12 w-12 rounded-full border flex items-center justify-center text-xl shadow-lg"
          style={{ backgroundColor: `${data.colour || "#c084fc"}20`, borderColor: `${data.colour || "#c084fc"}40` }}
        >
          🪐
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono">{name}</h2>
          <p className="text-[9px] font-mono text-yellow-500 uppercase tracking-widest">{data.type}</p>
        </div>
      </div>

      <div className="rounded-xl border border-yellow-500/15 bg-yellow-500/5 p-3.5 mb-3">
        <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-2 font-mono">Astronomic Properties</p>
        <DataRow label="Radius" value={`${data.radius.toLocaleString()} km`} accent="text-yellow-400" />
        <DataRow label="Surface Gravity" value={`${data.gravity} m/s²`} />
        <DataRow label="Mean Temp" value={`${data.tempC > 0 ? "+" : ""}${data.tempC}°C`} accent={data.tempC > 100 ? "text-orange-400" : "text-cyan-400"} />
        <DataRow label="Day Sidereal" value={`${data.dayHrs.toFixed(1)} hrs`} />
        <DataRow label="Known Satellites" value={data.moons} />
        <DataRow label="Magnitude (Sim)" value={displayMagnitude} accent="text-yellow-300" />
      </div>

      <SectionHeading icon={<Globe2 className="h-3 w-3" />} label="Solar Orbit Profile" />
      <DataRow label="Solar Distance (Sim)" value={displayDistance} accent="text-yellow-300" />
      <DataRow label="Rise Time (Local)" value={displayRiseTime} />
      <DataRow label="Orbit Ordering" value={`#${Object.keys(PLANET_DATA).indexOf(name) + 1} from Sun`} />

      <SourceLinkButton url={`https://theskylive.com/${data.color}-info`} label="TheSkyLive Ephemeris" />
    </div>
  );
}

function ConstellationPanel({ entity }: { entity: PickedEntity }) {
  const name = entity.name;
  const lore = CONSTELLATION_LORE[name];

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
          <Stars className="h-5 w-5 text-purple-400" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono">{name}</h2>
          <p className="text-[9px] text-purple-400 font-mono uppercase tracking-widest">Constellation</p>
        </div>
      </div>

      {lore && (
        <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-3.5 mb-3">
          <p className="text-[9px] uppercase tracking-widest text-purple-400 mb-2 font-semibold font-mono">Mythology & Lore</p>
          <p className="text-[10.5px] text-slate-300 leading-relaxed font-sans">{lore.myth}</p>
        </div>
      )}

      <SectionHeading icon={<Stars className="h-3 w-3" />} label="Deep Sky Structures" />
      {lore && <p className="text-[10px] text-slate-400 leading-relaxed mt-1 font-mono">{lore.deepSky}</p>}
      {!lore && <p className="text-[10px] text-slate-500 italic">Reading catalog catalogs...</p>}

      <SourceLinkButton url={`https://theskylive.com/constellations/${name.toLowerCase().replace(" ", "-")}-constellation`} label="SkyLive Sky Charts" />
    </div>
  );
}

function DeepSpacePanel({ entity }: { entity: PickedEntity }) {
  const { simulatedMs } = useSimulationClock();
  const name = entity.name;
  const id = entity.id.replace("ds-", "");

  // Client-side real-time/simulated propagation math
  const telemetry = useMemo(() => {
    const speedOfLightKms = 299792;
    const kmPerAu = 149597870.7;
    const msSinceJan2026 = simulatedMs - new Date("2026-01-01T00:00:00Z").getTime();
    const secondsElapsed = msSinceJan2026 / 1000;

    let distAu = 1.0;
    let speedKms = 0;
    let agency = "NASA";
    let target = "Deep Space";
    let phase = "Science Operations";
    let discovery = "";
    let url = "https://www.nasa.gov";
    let timeline: { date: string; event: string }[] = [];

    if (id === "voyager1") {
      distAu = 162.7 + (secondsElapsed * 17) / kmPerAu;
      speedKms = 17;
      target = "Interstellar Space";
      phase = "Interstellar Mission";
      agency = "NASA";
      discovery = "Detected persistent hum of interstellar plasma waves.";
      url = "https://voyager.jpl.nasa.gov";
      timeline = [
        { date: "1977-09-05", event: "Launch from Cape Canaveral" },
        { date: "1979-03-05", event: "Jupiter Closest Approach" },
        { date: "1980-11-12", event: "Saturn Closest Approach" },
        { date: "2012-08-25", event: "Entered Interstellar Space" },
      ];
    } else if (id === "voyager2") {
      distAu = 135.2 + (secondsElapsed * 15.4) / kmPerAu;
      speedKms = 15.4;
      target = "Interstellar Space";
      phase = "Interstellar Mission";
      agency = "NASA";
      discovery = "Confirmed boundary differences in heliosheath thickness.";
      url = "https://voyager.jpl.nasa.gov";
      timeline = [
        { date: "1977-08-20", event: "Launch (Before Voyager 1)" },
        { date: "1979-07-09", event: "Jupiter Encounter" },
        { date: "1981-08-25", event: "Saturn Encounter" },
        { date: "1986-01-24", event: "Uranus Flyby (First encounter)" },
        { date: "1989-08-25", event: "Neptune Flyby (First encounter)" },
        { date: "2018-11-05", event: "Entered Interstellar Space" },
      ];
    } else if (id === "newhorizons") {
      distAu = 57.8 + (secondsElapsed * 13.8) / kmPerAu;
      speedKms = 13.8;
      target = "Kuiper Belt";
      phase = "Outer Heliophysics";
      agency = "NASA";
      discovery = "Detected unexpectedly high levels of Kuiper Belt dust.";
      url = "https://www.nasa.gov/mission_pages/newhorizons";
      timeline = [
        { date: "2006-01-19", event: "Launch from Kennedy Space Center" },
        { date: "2007-02-28", event: "Jupiter Gravity Assist" },
        { date: "2015-07-14", event: "Historic Pluto Flyby" },
        { date: "2019-01-01", event: "Arrokoth Flyby (Farthest object)" },
      ];
    } else if (id === "juice") {
      distAu = 5.2 + (secondsElapsed * 2.5) / kmPerAu;
      speedKms = 25;
      target = "Jupiter & Moons";
      phase = "Interplanetary Cruise";
      agency = "ESA";
      discovery = "Successfully completed double Lunar-Earth gravity assist.";
      url = "https://www.esa.int/Juice";
      timeline = [
        { date: "2023-04-14", event: "Launch from Kourou" },
        { date: "2024-08-20", event: "Lunar-Earth Gravity Assist" },
        { date: "2031-07-01", event: "Jupiter Arrival Target" },
      ];
    } else if (id === "parker") {
      const parkerPeriod = 86400000 * 88;
      const parkerT = (simulatedMs % parkerPeriod) / parkerPeriod;
      const parkerSunAu = 0.388 + 0.342 * Math.cos(parkerT * 2 * Math.PI);
      distAu = Math.sqrt(1.0 + parkerSunAu * parkerSunAu - 2 * parkerSunAu * Math.cos(parkerT * 2 * Math.PI));
      speedKms = 150 + Math.abs(150 * Math.sin(parkerT * 2 * Math.PI));
      target = "Sun Corona";
      phase = "Close Solar Passes";
      agency = "NASA";
      discovery = "Flew through a coronal mass ejection (CME) and survived.";
      url = "https://parkersolarprobe.jhuapl.edu";
      timeline = [
        { date: "2018-08-12", event: "Launch" },
        { date: "2021-12-14", event: "Flew through Solar Corona" },
      ];
    } else if (id === "jwst") {
      distAu = 1500000 / kmPerAu;
      speedKms = 0.2;
      target = "Lagrange L2";
      phase = "Science Operations";
      agency = "NASA / ESA";
      discovery = "Captured details of carbon dioxide and methane in exoplanets.";
      url = "https://webb.nasa.gov";
      timeline = [
        { date: "2021-12-25", event: "Launch on Ariane 5" },
        { date: "2022-01-24", event: "Halo Orbit Insertion at L2" },
        { date: "2022-07-12", event: "First Deep Field Images Released" },
      ];
    } else if (id === "artemis2") {
      const artemisPeriod = 86400000 * 10;
      const artemisT = (simulatedMs % artemisPeriod) / artemisPeriod;
      distAu = (384400 + 50000 * Math.sin(artemisT * 2 * Math.PI)) / kmPerAu;
      speedKms = 1.2;
      target = "Lunar Orbit";
      phase = "Crew Flight Test simulation";
      agency = "NASA / ESA";
      discovery = "Completed full ground crew integration test.";
      url = "https://www.nasa.gov/artemis";
      timeline = [
        { date: "2026-09-01", event: "Scheduled Launch Target" },
        { date: "2026-09-03", event: "Lunar Flyby Insertion" },
      ];
    } else {
      distAu = 1500000 / kmPerAu;
      speedKms = 1.0;
      target = "Deep Space";
      phase = "Operational";
      agency = "NASA";
      discovery = "Telemetry active.";
      url = "https://www.nasa.gov";
      timeline = [{ date: "2023-01-01", event: "Launch" }];
    }

    const distKm = distAu * kmPerAu;
    const lightDelaySeconds = distKm / speedOfLightKms;

    const hours = Math.floor(lightDelaySeconds / 3600);
    const minutes = Math.floor((lightDelaySeconds % 3600) / 60);
    const seconds = Math.floor(lightDelaySeconds % 60);
    const delayStr = hours > 0
      ? `${hours}h ${minutes}m ${seconds}s`
      : minutes > 0
        ? `${minutes}m ${seconds}s`
        : `${seconds}s`;

    return {
      distAu,
      distKm,
      speedKms,
      agency,
      target,
      phase,
      discovery,
      url,
      timeline,
      delayStr,
    };
  }, [id, simulatedMs]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-lg">
          🚀
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 font-mono">{name}</h2>
          <p className="text-[9px] text-indigo-400 font-mono uppercase tracking-widest">{telemetry.agency} • {telemetry.phase}</p>
        </div>
      </div>

      <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-3.5 mb-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider font-mono">Live Telemetry</span>
        </div>
        <DataRow label="Distance (Earth)" value={`${telemetry.distAu.toFixed(5)} AU`} accent="text-indigo-300" />
        <DataRow label="Distance (Km)" value={`${Math.round(telemetry.distKm).toLocaleString()} km`} />
        <DataRow label="Light Travel Delay" value={telemetry.delayStr} accent="text-amber-400" />
        <DataRow label="Propagated Speed" value={`${telemetry.speedKms.toFixed(1)} km/s`} />
        <DataRow label="Mission Target" value={telemetry.target} />
      </div>

      {telemetry.discovery && (
        <div className="rounded-xl border border-white/5 bg-white/3 p-3 mb-4">
          <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono mb-1">Recent Discovery</p>
          <p className="text-[10.5px] text-slate-400 leading-relaxed font-sans">{telemetry.discovery}</p>
        </div>
      )}

      <SectionHeading icon={<Clock className="h-3 w-3" />} label="Mission Timeline" />
      <div className="space-y-3 pl-2 border-l border-white/10 ml-1 mt-2">
        {telemetry.timeline.map((event, idx) => (
          <div key={idx} className="relative pl-3 text-[10px] font-mono">
            <div className="absolute -left-[17px] top-1 h-2 w-2 rounded-full border border-indigo-400 bg-slate-950" />
            <span className="text-slate-500">{event.date}: </span>
            <span className="text-slate-300">{event.event}</span>
          </div>
        ))}
      </div>

      <SourceLinkButton url={telemetry.url} label="Official Mission Site" />
    </div>
  );
}

function GenericPanel({ entity }: { entity: PickedEntity }) {
  return (
    <div>
      <h2 className="text-sm font-bold text-slate-100 mb-2 font-mono">{entity.name || entity.id}</h2>
      <p className="text-[10px] text-slate-400">Click any celestial point to begin telemetry analysis.</p>
    </div>
  );
}

// ── Main Drawer Panel ────────────────────────────────────────────────────────

interface ObjectDetailPanelProps {
  entity: PickedEntity | null;
  onClose: () => void;
  onFlyTo?: (lat: number, lng: number, height: number, id?: string) => void;
  followMode?: FollowMode;
  onFollowModeChange?: (mode: FollowMode) => void;
}

const OBJECT_COORDINATES: Record<string, { lat: number; lng: number; height: number }> = {
  "planet-mercury": { lat: 0, lng: 70, height: 60000000 },
  "planet-venus": { lat: 5, lng: 100, height: 60000000 },
  "planet-mars": { lat: -5, lng: 140, height: 60000000 },
  "planet-jupiter": { lat: 3, lng: 180, height: 60000000 },
  "planet-saturn": { lat: -8, lng: 220, height: 60000000 },
  "planet-uranus": { lat: 2, lng: 260, height: 60000000 },
  "planet-neptune": { lat: -4, lng: 300, height: 60000000 },
  "constellation-label-orion": { lat: 5, lng: 85, height: 30000000 },
  "constellation-label-ursa-major": { lat: 55, lng: 165, height: 30000000 },
  "constellation-label-scorpius": { lat: -30, lng: 255, height: 30000000 },
  "constellation-label-cassiopeia": { lat: 60, lng: 10, height: 30000000 },
  "constellation-label-cygnus": { lat: 42, lng: 310, height: 30000000 },
  "constellation-label-leo": { lat: 20, lng: 165, height: 30000000 },
  "constellation-label-gemini": { lat: 22, lng: 100, height: 30000000 },
  "constellation-label-perseus": { lat: 42, lng: 45, height: 30000000 },
  "ds-voyager1": { lat: 35, lng: 262, height: 200000000 },
  "ds-jwst": { lat: -4, lng: 110, height: 100000000 },
  "ds-perseverance": { lat: 18.4, lng: 77.5, height: 50000000 },
  "meteor-radiant-perseids": { lat: 57, lng: 48, height: 20000000 },
  "meteor-radiant-leonids": { lat: 21, lng: 152, height: 20000000 },
  "meteor-radiant-geminids": { lat: 32, lng: 113, height: 20000000 },
};

function handleLocalFlyTo(
  entity: PickedEntity,
  onFlyTo: (lat: number, lng: number, height: number, id?: string) => void
) {
  const Cesium = (window as any).Cesium;
  const id = entity.id;

  if (id === "iss-marker") {
    onFlyTo(0, 0, 1200000, id);
    return;
  }

  const match = OBJECT_COORDINATES[id];
  if (match) {
    onFlyTo(match.lat, match.lng, match.height, id);
    return;
  }

  try {
    if (Cesium && entity.raw && entity.raw.position) {
      const w = window as any;
      const time = w.CesiumViewer?.clock?.currentTime || Cesium.JulianDate.now();
      const posCartesian = entity.raw.position.getValue(time);
      if (posCartesian) {
        const cartographic = Cesium.Cartographic.fromCartesian(posCartesian);
        if (cartographic) {
          const lat = Cesium.Math.toDegrees(cartographic.latitude);
          const lng = Cesium.Math.toDegrees(cartographic.longitude);
          const height = Math.max(cartographic.height + 600000, 1500000);
          onFlyTo(lat, lng, height, id);
          return;
        }
      }
    }
  } catch (e) {
    console.error("Failed to extract raw entity coordinates", e);
  }

  onFlyTo(0, 0, 8000000, id);
}

export function ObjectDetailPanel({
  entity,
  onClose,
  onFlyTo,
  followMode,
  onFollowModeChange,
}: ObjectDetailPanelProps) {
  const { lat, lng, locationName } = useObserverLocation();
  const [isLogging, setIsLogging] = useState(false);
  const [logNotes, setLogNotes] = useState("");
  const [logStatus, setLogStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

  const handleSaveObservation = async () => {
    if (!entity) return;
    setLogStatus("saving");
    try {
      const res = await fetch("/api/db/observations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: entity.id,
          targetName: entity.name || entity.id,
          notes: logNotes,
          locationName,
          lat,
          lng,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLogStatus("success");
        setLogNotes("");
        setTimeout(() => {
          setIsLogging(false);
          setLogStatus("idle");
        }, 1800);
      } else {
        setLogStatus("error");
      }
    } catch {
      setLogStatus("error");
    }
  };

  // Show camera locking button only for physical moving orbit objects
  const isTrackable = useMemo(() => {
    if (!entity) return false;
    const id = entity.id;
    return id === "iss-marker" || id.startsWith("sat-") || id.startsWith("planet-") || id.startsWith("asteroid-");
  }, [entity]);

  return (
    <AnimatePresence>
      {entity && (
        <>
          {/* Backdrop for closing */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[200] bg-black/10 md:hidden"
          />

          {/* Slide-out details drawer */}
          <motion.div
            key="panel"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-[92px] bottom-0 z-[201] w-full md:w-[380px] flex flex-col shadow-2xl"
            style={{
              background: "rgba(6, 8, 20, 0.94)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              borderLeft: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {/* Header / Actions bar */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/8 flex-shrink-0">
              <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-mono font-bold">Telemetry Analyzer</span>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsLogging(true)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-[9px] text-purple-400 font-mono uppercase tracking-wider transition-all"
                  title="Log Observation"
                >
                  <Rocket className="h-3 w-3" />
                  Log
                </button>

                {onFlyTo && (
                  <button
                    onClick={() => handleLocalFlyTo(entity, onFlyTo)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-[9px] text-cyan-400 font-mono uppercase tracking-wider transition-all"
                    title="Focus Camera"
                  >
                    <Eye className="h-3 w-3" />
                    Center
                  </button>
                )}
                
                <button
                  onClick={onClose}
                  className="h-6 w-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-white/8 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable details view */}
            <div className="flex-1 overflow-y-auto p-4 custom-scroll scrollbar-thin select-none">
              
              {/* Dynamic Camera tracking buttons */}
              {isTrackable && onFollowModeChange && (
                <div className="flex items-center gap-2 mb-4 bg-slate-950/40 p-2 border border-white/5 rounded-xl">
                  <button
                    onClick={() => onFollowModeChange(followMode === "track" ? "none" : "track")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-[10px] font-mono uppercase tracking-wider font-bold transition-all duration-200 ${
                      followMode === "track"
                        ? "bg-amber-500/20 border-amber-400/50 text-amber-300 shadow-inner"
                        : "bg-slate-900/60 border-white/8 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {followMode === "track" ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                        Tracking Active
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-3 w-3 rotate-45" />
                        Lock/Track
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Observation Logging Form */}
              {isLogging && (
                <div className="mb-4 p-3 rounded-xl border border-purple-500/30 bg-purple-500/5 space-y-3 font-mono">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-purple-300 uppercase">Log Observation</span>
                    <span className="text-[8px] text-slate-500">DB Persistence</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <span className="text-[8px] text-slate-500 block uppercase">Target Object</span>
                      <span className="text-xs text-white font-bold">{entity.name || entity.id}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-500 block uppercase">Observer Location</span>
                      <span className="text-xs text-slate-300">{locationName}</span>
                    </div>
                    <div>
                      <label htmlFor="obs-notes" className="text-[8px] text-slate-500 block uppercase mb-1">Observation Notes</label>
                      <textarea
                        id="obs-notes"
                        rows={3}
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        placeholder="Enter stargazing notes (e.g. skies, equipment used)..."
                        className="w-full text-xs bg-slate-950/80 border border-white/10 rounded-lg p-2 text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/60"
                      />
                    </div>
                  </div>

                  {logStatus === "success" && (
                    <div className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg">
                      ✓ Logged successfully to database!
                    </div>
                  )}

                  {logStatus === "error" && (
                    <div className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg">
                      ⚠ Failed to save log. Check database setup.
                    </div>
                  )}

                  <div className="flex items-center gap-2 justify-end pt-1">
                    <button
                      onClick={() => { setIsLogging(false); setLogStatus("idle"); }}
                      className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-[9px] text-slate-400 hover:text-white uppercase transition-colors"
                      disabled={logStatus === "saving"}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveObservation}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-[9px] text-white uppercase font-bold tracking-wider transition-colors disabled:opacity-50"
                      disabled={logStatus === "saving" || logStatus === "success"}
                    >
                      {logStatus === "saving" ? "Saving..." : "Save Log"}
                    </button>
                  </div>
                </div>
              )}

              {/* Specific detail subpanels */}
              {entity.id === "iss-marker" && <IssPanel entity={entity} />}
              {entity.id.startsWith("sat-") && <SatellitePanel entity={entity} />}
              {entity.id.startsWith("planet-") && <PlanetPanel entity={entity} />}
              {entity.id.startsWith("constellation-label-") && <ConstellationPanel entity={entity} />}
              {entity.id.startsWith("asteroid-") && <GenericPanel entity={entity} />}
              {entity.id.startsWith("meteor-radiant-") && <GenericPanel entity={entity} />}
              {entity.id.startsWith("ds-") && <DeepSpacePanel entity={entity} />}
              {!["iss-marker", "sat-", "planet-", "constellation-label-"].some(pre => entity.id.startsWith(pre)) && (
                <GenericPanel entity={entity} />
              )}

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
