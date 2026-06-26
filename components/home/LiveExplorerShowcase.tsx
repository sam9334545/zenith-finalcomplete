"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import {
  Search,
  Compass,
  Play,
  FastForward,
  Rewind,
  Info,
  LayoutGrid,
  Orbit,
  ShieldAlert,
  Navigation,
  Calendar,
  Settings,
  Activity,
  MapPin,
  Loader2,
} from "lucide-react";

/* ── Lazy-load the heavy Cesium globe (only when this section is in view) ── */

const CesiumGlobe = dynamic(
  () => import("@/features/globe/CesiumGlobe").then((m) => m.CesiumGlobe),
  { ssr: false, loading: () => <GlobePlaceholder /> }
);

const IssLayer = dynamic(
  () => import("@/features/globe/IssLayer").then((m) => m.IssLayer),
  { ssr: false }
);

const SatelliteLayer = dynamic(
  () => import("@/features/globe/SatelliteLayer").then((m) => m.SatelliteLayer),
  { ssr: false }
);

const ConstellationLayer = dynamic(
  () =>
    import("@/features/globe/ConstellationLayer").then(
      (m) => m.ConstellationLayer
    ),
  { ssr: false }
);

const OrbitPathLayer = dynamic(
  () => import("@/features/globe/OrbitPathLayer").then((m) => m.OrbitPathLayer),
  { ssr: false }
);

/* ── City geocoding dictionary (fast offline lookup) ────────────────────── */

const CITY_DB: Record<string, { lat: number; lng: number; display: string }> = {
  mumbai:       { lat: 19.076,  lng: 72.8777,  display: "Mumbai, India" },
  delhi:        { lat: 28.6139, lng: 77.2090,   display: "New Delhi, India" },
  "new delhi":  { lat: 28.6139, lng: 77.2090,   display: "New Delhi, India" },
  london:       { lat: 51.5074, lng: -0.1278,   display: "London, UK" },
  "new york":   { lat: 40.7128, lng: -74.006,   display: "New York, USA" },
  nyc:          { lat: 40.7128, lng: -74.006,   display: "New York, USA" },
  tokyo:        { lat: 35.6762, lng: 139.6503,  display: "Tokyo, Japan" },
  paris:        { lat: 48.8566, lng: 2.3522,    display: "Paris, France" },
  berlin:       { lat: 52.52,   lng: 13.405,    display: "Berlin, Germany" },
  sydney:       { lat: -33.8688,lng: 151.2093,  display: "Sydney, Australia" },
  dubai:        { lat: 25.2048, lng: 55.2708,   display: "Dubai, UAE" },
  singapore:    { lat: 1.3521,  lng: 103.8198,  display: "Singapore" },
  beijing:      { lat: 39.9042, lng: 116.4074,  display: "Beijing, China" },
  shanghai:     { lat: 31.2304, lng: 121.4737,  display: "Shanghai, China" },
  moscow:       { lat: 55.7558, lng: 37.6173,   display: "Moscow, Russia" },
  "los angeles":{ lat: 34.0522, lng: -118.2437, display: "Los Angeles, USA" },
  chicago:      { lat: 41.8781, lng: -87.6298,  display: "Chicago, USA" },
  toronto:      { lat: 43.6532, lng: -79.3832,  display: "Toronto, Canada" },
  bangalore:    { lat: 12.9716, lng: 77.5946,   display: "Bangalore, India" },
  bengaluru:    { lat: 12.9716, lng: 77.5946,   display: "Bengaluru, India" },
  hyderabad:    { lat: 17.385,  lng: 78.4867,   display: "Hyderabad, India" },
  chennai:      { lat: 13.0827, lng: 80.2707,   display: "Chennai, India" },
  kolkata:      { lat: 22.5726, lng: 88.3639,   display: "Kolkata, India" },
  pune:         { lat: 18.5204, lng: 73.8567,   display: "Pune, India" },
  jamshedpur:   { lat: 22.8067, lng: 86.2029,   display: "Jamshedpur, India" },
  "san francisco": { lat: 37.7749, lng: -122.4194, display: "San Francisco, USA" },
  cairo:        { lat: 30.0444, lng: 31.2357,   display: "Cairo, Egypt" },
  rome:         { lat: 41.9028, lng: 12.4964,   display: "Rome, Italy" },
  istanbul:     { lat: 41.0082, lng: 28.9784,   display: "Istanbul, Turkey" },
  "sao paulo":  { lat: -23.5505,lng: -46.6333,  display: "São Paulo, Brazil" },
  "rio de janeiro": { lat: -22.9068, lng: -43.1729, display: "Rio de Janeiro, Brazil" },
  nairobi:      { lat: -1.2921, lng: 36.8219,   display: "Nairobi, Kenya" },
  bangkok:      { lat: 13.7563, lng: 100.5018,  display: "Bangkok, Thailand" },
  seoul:        { lat: 37.5665, lng: 126.978,   display: "Seoul, South Korea" },
  jakarta:      { lat: -6.2088, lng: 106.8456,  display: "Jakarta, Indonesia" },
  "cape town":  { lat: -33.9249,lng: 18.4241,   display: "Cape Town, South Africa" },
};

/* ── Nominatim fallback geocoder ────────────────────────────────────────── */
async function geocodeRemote(
  q: string
): Promise<{ lat: number; lng: number; display: string } | null> {
  try {
    const resp = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
      { headers: { "User-Agent": "ZenithApp/1.0" } }
    );
    const data = await resp.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        display: data[0].display_name.split(",").slice(0, 2).join(","),
      };
    }
  } catch {
    /* Silently fall back */
  }
  return null;
}

/* ── Loading placeholder ────────────────────────────────────────────────── */

function GlobePlaceholder() {
  return (
    <div className="flex items-center justify-center w-full h-full bg-gradient-to-b from-blue-950/10 to-[#020617]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
        <span className="text-[9px] text-white/40 tracking-wider uppercase">
          Loading 3D Globe…
        </span>
      </div>
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */

export function LiveExplorerShowcase() {
  /* Location state */
  const [location, setLocation] = useState({ lat: 19.076, lng: 72.8777 });
  const [locationName, setLocationName] = useState("Mumbai, India");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  /* Globe control state */
  const [globeLoaded, setGlobeLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<any>(null);

  /* Active layer state */
  const [activeLayers, setActiveLayers] = useState({
    iss: true,
    satellites: true,
    constellations: false,
    orbits: true,
  });

  const [activeView, setActiveView] = useState("Earth View");

  /* UTC clock */
  const [utcTime, setUtcTime] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setUtcTime(
        now.toISOString().replace("T", " ").slice(0, 19) + " UTC"
      );
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  /* Detect user geolocation on mount */
  useEffect(() => {
    if (!navigator?.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocation({ lat, lng });
        /* Try reverse geocode */
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { "User-Agent": "ZenithApp/1.0" } }
          );
          const data = await resp.json();
          if (data?.address) {
            const city =
              data.address.city || data.address.town || data.address.village || "";
            const country = data.address.country || "";
            setLocationName(city ? `${city}, ${country}` : `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`);
          }
        } catch {
          setLocationName(`${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`);
        }
      },
      () => {
        /* Fallback: Mumbai */
      },
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 8000 }
    );
  }, []);

  /* IntersectionObserver — only mount Cesium when the section scrolls into view */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Globe ready callback */
  const handleGlobeReady = useCallback((viewer: any) => {
    viewerRef.current = viewer;
    setGlobeLoaded(true);
  }, []);

  /* Fly-to helper */
  const flyToLocation = useCallback(
    async (lat: number, lng: number) => {
      const viewer = viewerRef.current;
      if (!viewer) return;
      try {
        const Cesium = await import("cesium");
        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(lng, lat, 8_000_000),
          orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
          duration: 2,
        });
      } catch { /* noop */ }
    },
    []
  );

  /* Search handler */
  const handleSearch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const q = searchQuery.trim().toLowerCase();
      if (!q) return;

      setIsSearching(true);

      /* Offline dictionary first */
      const local = CITY_DB[q];
      if (local) {
        setLocation({ lat: local.lat, lng: local.lng });
        setLocationName(local.display);
        flyToLocation(local.lat, local.lng);
        setIsSearching(false);
        return;
      }

      /* Fallback to remote geocoding */
      const remote = await geocodeRemote(q);
      if (remote) {
        setLocation({ lat: remote.lat, lng: remote.lng });
        setLocationName(remote.display);
        flyToLocation(remote.lat, remote.lng);
      }

      setIsSearching(false);
    },
    [searchQuery, flyToLocation]
  );

  /* Sidebar items */
  const sidebarItems = useMemo(
    () => [
      { name: "Earth View", icon: Navigation, layer: null },
      { name: "Solar System", icon: Orbit, layer: null },
      { name: "ISS Tracker", icon: Info, layer: "iss" as const },
      { name: "Satellites", icon: LayoutGrid, layer: "satellites" as const },
      { name: "Constellations", icon: Activity, layer: "constellations" as const },
      { name: "Events", icon: Calendar, layer: null },
      { name: "Zenith Score", icon: ShieldAlert, layer: null },
      { name: "Observatories", icon: Compass, layer: null },
      { name: "Settings", icon: Settings, layer: null },
    ],
    []
  );

  const handleSidebarClick = useCallback(
    (item: (typeof sidebarItems)[number]) => {
      setActiveView(item.name);
      if (item.layer) {
        setActiveLayers((prev) => ({
          ...prev,
          [item.layer!]: !prev[item.layer!],
        }));
      }
    },
    [sidebarItems]
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Glow backgrounds */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/3 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          {/* Left Text Column (4/12) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-4 flex flex-col justify-center"
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-blue-400 font-bold text-xs tracking-widest uppercase">
                I
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
                LIVE 3D EXPLORER
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-white">
              A Living Digital Twin of the Sky
            </h2>

            <p className="mt-6 text-sm leading-relaxed text-white/50">
              Our real-time 3D engine shows you exactly what is above you right
              now with unmatched accuracy and beautiful visualizations.
            </p>

            <div className="mt-8">
              <a
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30"
              >
                TRY LIVE EXPLORER
              </a>
            </div>
          </motion.div>

          {/* Right Preview Mockup Column (8/12) */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-8 relative"
          >
            {/* Outer Mockup Shell */}
            <div className="w-full rounded-2xl border border-white/[0.08] bg-slate-950/60 backdrop-blur-xl p-3 shadow-[0_0_50px_rgba(59,130,246,0.1)]">
              {/* Window Frame Inner Content */}
              <div className="rounded-xl overflow-hidden bg-[#030712] border border-white/[0.04]">
                {/* Top Control Bar */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 bg-slate-950/80">
                  <div className="flex items-center gap-1.5 w-1/4">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
                    <span className="ml-3 text-[9px] font-bold text-white/40 tracking-wider">
                      ZENITH
                    </span>
                  </div>

                  {/* Search Bar — functional */}
                  <form
                    onSubmit={handleSearch}
                    className="flex items-center gap-2 flex-1 max-w-[280px] rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-1.5"
                  >
                    {isSearching ? (
                      <Loader2 className="h-3 w-3 text-blue-400 animate-spin" />
                    ) : (
                      <Search className="h-3 w-3 text-white/30" />
                    )}
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search location…"
                      className="text-[10px] text-white/80 bg-transparent outline-none w-full placeholder:text-white/20"
                    />
                  </form>

                  {/* Location & GPS readout */}
                  <div className="flex items-center justify-end gap-2 w-1/4">
                    <div className="text-right">
                      <p className="text-[9px] font-bold text-white/80">
                        {locationName}
                      </p>
                      <p className="text-[7.5px] font-mono text-white/40">
                        {Math.abs(location.lat).toFixed(4)}°{" "}
                        {location.lat >= 0 ? "N" : "S"},{" "}
                        {Math.abs(location.lng).toFixed(4)}°{" "}
                        {location.lng >= 0 ? "E" : "W"}
                      </p>
                    </div>
                    <div className="h-6 w-6 rounded-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-blue-400">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                {/* Main Mockup Workspace */}
                <div className="flex h-[400px] relative">
                  {/* Left Sidebar */}
                  <div className="w-[140px] flex-shrink-0 border-r border-white/[0.05] bg-slate-950/30 flex flex-col py-3 px-2 gap-1 justify-between">
                    <div className="space-y-1">
                      {sidebarItems.map((item) => {
                        const IconComponent = item.icon;
                        const isActive = item.name === activeView;
                        const isLayerOn = item.layer
                          ? activeLayers[item.layer]
                          : false;
                        return (
                          <button
                            key={item.name}
                            onClick={() => handleSidebarClick(item)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[9.5px] font-semibold tracking-wide transition-all ${
                              isActive
                                ? "bg-blue-600/10 border border-blue-500/20 text-blue-400"
                                : "text-white/40 border border-transparent hover:text-white/70 hover:bg-white/[0.02]"
                            }`}
                          >
                            <IconComponent className="h-3.5 w-3.5" />
                            <span className="flex-1 text-left">{item.name}</span>
                            {item.layer && (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isLayerOn
                                    ? "bg-emerald-400"
                                    : "bg-white/20"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Center Globe Viewport — LIVE Cesium */}
                  <div className="flex-1 relative bg-[#030712] overflow-hidden">
                    {inView ? (
                      <CesiumGlobe
                        onReady={handleGlobeReady}
                        className="w-full h-full"
                      >
                        {activeLayers.iss && <IssLayer followIss={false} />}
                        {activeLayers.satellites && <SatelliteLayer />}
                        {activeLayers.constellations && <ConstellationLayer />}
                        {activeLayers.orbits && <OrbitPathLayer />}
                      </CesiumGlobe>
                    ) : (
                      <GlobePlaceholder />
                    )}

                    {/* Coordinates Readout Overlay (Top Left of Viewer) */}
                    <div className="absolute top-4 left-4 bg-slate-950/60 border border-white/[0.06] rounded-md px-2 py-1 backdrop-blur-sm pointer-events-none z-10">
                      <span className="text-[7.5px] font-mono text-white/50 tracking-wider">
                        {utcTime}
                      </span>
                    </div>

                    {/* Live ISS Information Card Overlay (Right Side of Viewer) */}
                    <div className="absolute right-4 top-4 w-44 rounded-xl border border-white/[0.08] bg-slate-950/80 p-3 shadow-xl backdrop-blur-md z-10">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-white/80">
                          ISS (ZARYA)
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                          <span className="text-[6.5px] text-emerald-400 font-bold uppercase tracking-wider">
                            LIVE
                          </span>
                        </div>
                      </div>

                      {/* Mini ISS Graphic */}
                      <div className="my-2 border-t border-b border-white/[0.05] py-2 flex justify-center">
                        <svg
                          className="w-16 h-8 text-blue-400/80"
                          viewBox="0 0 40 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1"
                        >
                          <rect x="15" y="8" width="10" height="4" rx="1" />
                          <line x1="5" y1="10" x2="35" y2="10" />
                          <rect
                            x="2"
                            y="2"
                            width="4"
                            height="16"
                            fill="rgba(59,130,246,0.1)"
                          />
                          <rect
                            x="34"
                            y="2"
                            width="4"
                            height="16"
                            fill="rgba(59,130,246,0.1)"
                          />
                        </svg>
                      </div>

                      {/* Stats list */}
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[8px] leading-tight">
                        <div>
                          <p className="text-white/40 uppercase">Altitude</p>
                          <p className="font-semibold text-white">408 km</p>
                        </div>
                        <div>
                          <p className="text-white/40 uppercase">Velocity</p>
                          <p className="font-semibold text-white">7.66 km/s</p>
                        </div>
                        <div>
                          <p className="text-white/40 uppercase">Latitude</p>
                          <p className="font-semibold text-white">
                            {location.lat.toFixed(2)}°{" "}
                            {location.lat >= 0 ? "N" : "S"}
                          </p>
                        </div>
                        <div>
                          <p className="text-white/40 uppercase">Longitude</p>
                          <p className="font-semibold text-white">
                            {location.lng.toFixed(2)}°{" "}
                            {location.lng >= 0 ? "E" : "W"}
                          </p>
                        </div>
                        <div className="col-span-2 mt-1 pt-1 border-t border-white/[0.05] flex justify-between">
                          <span className="text-white/40 uppercase">
                            Visibility
                          </span>
                          <span className="text-emerald-400 font-semibold">
                            Excellent
                          </span>
                        </div>
                        <div className="col-span-2 flex justify-between">
                          <span className="text-white/40 uppercase">
                            Next Pass
                          </span>
                          <span className="text-blue-400 font-semibold">
                            00:12:56
                          </span>
                        </div>
                      </div>

                      {/* Track in 3D button */}
                      <a
                        href="/explore?tab=iss"
                        className="mt-3 block w-full text-center rounded-lg bg-blue-600 hover:bg-blue-500 py-1.5 text-[8px] font-bold text-white uppercase transition-colors"
                      >
                        TRACK IN 3D
                      </a>
                    </div>
                  </div>
                </div>

                {/* Bottom Timeline Controls */}
                <div className="flex items-center gap-4 border-t border-white/[0.06] px-4 py-2.5 bg-slate-950/80 text-[10px]">
                  {/* Left: Playback Controls */}
                  <div className="flex items-center gap-2">
                    <button className="text-white/40 hover:text-white transition-colors">
                      <Rewind className="h-3.5 w-3.5" />
                    </button>
                    <button className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center text-white">
                      <Play className="h-3 w-3 fill-white ml-0.5" />
                    </button>
                    <button className="text-white/40 hover:text-white transition-colors">
                      <FastForward className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Middle: Timeline Slider Track */}
                  <div className="flex-1 flex items-center gap-3">
                    <span className="text-[8.5px] font-mono text-white/40">
                      -2h
                    </span>
                    <div className="flex-1 h-1 rounded-full bg-white/[0.08] relative">
                      <div className="absolute top-1/2 left-[60%] -translate-y-1/2 h-3 w-3 rounded-full bg-blue-500 border-2 border-slate-950 shadow-[0_0_8px_#3b82f6]" />
                      <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-blue-600 to-blue-500" />
                    </div>
                    <span className="text-[8.5px] font-mono text-white/40">
                      +2h
                    </span>
                  </div>

                  {/* Right: Mode Indicator */}
                  <div className="flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.06] rounded-md px-2 py-1 text-[8.5px]">
                    <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-emerald-400 font-bold uppercase">
                      Real-time
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
