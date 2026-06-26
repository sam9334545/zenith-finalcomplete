import { motion } from "framer-motion";
import { ArrowRight, Satellite, Compass, Stars, Globe, Radio, Users, Sparkles } from "lucide-react";
import { HeroEarth } from "./HeroEarth";

export function HeroSection() {
  return (
    // FIX 1: Remove `overflow-hidden` → was clipping the globe & orbit ring at the section edge.
    // Keep `overflow-x-hidden` only to prevent horizontal scrollbar, but allow vertical overflow.
    <section className="relative min-h-screen w-full overflow-x-hidden bg-[#020617] flex items-center pt-20">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      {/* FIX 2: Use a true 45/55 column split (no more xl:flex-row on right column).
               Left = 45%, Right = 55%.  Max width 1440px, generous padding. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row items-center gap-0 px-6 md:px-12 py-12 lg:py-20">

        {/* ── Left Column: Brand & CTA (45%) ────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex w-full lg:w-[45%] flex-col justify-center lg:min-h-[calc(100vh-80px)] z-20 pr-0 lg:pr-8"
        >
          <div className="max-w-xl">
            {/* ZENITH Display Text */}
            <h1 className="font-display text-[90px] md:text-[110px] font-extrabold leading-none tracking-[0.05em] text-center lg:text-left">
              <span className="bg-gradient-to-b from-white via-white/95 to-white/40 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                ZENITH
              </span>
            </h1>

            {/* Subtitle with decorative lines */}
            <div className="my-4 flex items-center gap-4 justify-center lg:justify-start">
              <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-blue-500/50" />
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-400/80">
                THE CELESTIAL EYE
              </span>
              <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-blue-500/50" />
            </div>

            {/* Headlines */}
            <div className="mt-6 space-y-2 text-center lg:text-left">
              <p className="text-2xl md:text-3xl font-light tracking-wide text-white/90">
                Everything Above You.
              </p>
              <p className="text-2xl md:text-3xl font-bold tracking-wide bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent">
                Finally Within Reach.
              </p>
            </div>

            {/* Description */}
            <p className="mt-6 text-sm leading-relaxed text-white/50 text-center lg:text-left max-w-md mx-auto lg:mx-0">
              Astronomical Observation Intelligence Platform. Explore a living digital twin of the sky above your location.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-4">
              <a
                href="/explore"
                className="group inline-flex items-center gap-2.5 rounded-full bg-blue-600 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-blue-500 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
              >
                Launch Explorer
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#solar-system"
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.02] backdrop-blur-sm px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white/90 transition-all hover:border-white/20 hover:bg-white/[0.05]"
              >
                <Compass className="h-4 w-4 text-blue-400 group-hover:rotate-45 transition-transform duration-300" />
                View Solar System
              </a>
            </div>

            {/* Statistics grid */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/[0.06] pt-6 max-w-md mx-auto lg:mx-0">
              {[
                { value: "5,000+", label: "Active Satellites", icon: Satellite, color: "text-blue-400" },
                { value: "88", label: "Constellations", icon: Stars, color: "text-purple-400" },
                { value: "8", label: "Planets", icon: Globe, color: "text-blue-500" },
                { value: "Active", label: "Meteor Showers", icon: Sparkles, color: "text-amber-400" },
                { value: "10 Crew", label: "ISS Crew Count", icon: Users, color: "text-emerald-400" },
                { value: "Live", label: "Real-Time Tracking", icon: Radio, color: "text-rose-400" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center lg:items-start text-center lg:text-left bg-white/[0.01] border border-white/[0.03] rounded-lg p-2.5">
                  <stat.icon className={`h-4 w-4 ${stat.color} mb-1.5`} />
                  <p className="font-display text-sm font-bold text-white">{stat.value}</p>
                  <p className="text-[7px] uppercase tracking-wider text-white/40 leading-none mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Right Column: Earth Centerpiece (55%) ─────────────────────── */}
        {/* FIX 3: Always flex-col (never flex-row). Globe goes full-width of
                   the right column, ISS card is stacked below the globe.
                   No absolute positioning on ISS card → no overflow dependency. */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="relative flex w-full lg:w-[55%] flex-col items-center justify-center gap-8 lg:min-h-[calc(100vh-80px)]"
        >
          {/* Ambient radial glow behind globe */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[10%] left-[10%] w-[80%] h-[80%] bg-gradient-radial from-blue-500/5 via-transparent to-transparent rounded-full" />
          </div>

          {/* FIX 4: Globe container — full column width, adequate height.
                     padding: 48px on each side so the orbit ring (which extends
                     beyond the sphere) never touches the column edge. */}
          <div
            className="relative w-full"
            style={{
              // 48px safe margin on each side ensures orbit ring visibility
              padding: "48px",
              // Height: use aspect-ratio trick so it scales proportionally
              height: "clamp(400px, 65vh, 700px)",
            }}
          >
            {/* Inner wrapper fills the padded area — this is what HeroEarth measures */}
            <div className="relative w-full h-full">
              <HeroEarth />
            </div>
          </div>

          {/* ── ISS Information Card — Option C: centered below globe ──── */}
          {/* FIX 5: Static flow positioning, centered on globe axis, 32px gap
                     guaranteed by the padding above + mt-0 here. */}
          <div className="relative w-full max-w-[380px] mx-auto z-20 rounded-2xl border border-white/[0.08] bg-slate-950/85 backdrop-blur-xl p-4 shadow-[0_0_30px_rgba(59,130,246,0.15)]">
            {/* Connecting accent line from top of card toward globe */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-[1px] h-4 bg-gradient-to-b from-blue-500/40 to-transparent" />

            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[9px] font-bold text-emerald-400 tracking-wider uppercase">
                    LIVE NOW
                  </span>
                </div>
                <h4 className="mt-0.5 text-xs font-bold text-white tracking-wide uppercase">
                  INTERNATIONAL SPACE STATION
                </h4>
              </div>
              {/* Micro ISS illustration */}
              <div className="h-7 w-7 text-blue-400/80">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M2 12h20M12 2v20M8 8h8v8H8z" />
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </div>
            </div>

            {/* Stats Row */}
            <div className="mt-4 grid grid-cols-4 gap-2 border-t border-b border-white/[0.06] py-3">
              <div>
                <p className="text-[14px] font-bold text-white font-mono leading-none">00:12:56</p>
                <p className="text-[8px] font-medium text-white/40 uppercase mt-1">Next Pass</p>
              </div>
              <div>
                <p className="text-[14px] font-bold text-white font-mono leading-none">68°</p>
                <p className="text-[8px] font-medium text-white/40 uppercase mt-1">Elevation</p>
              </div>
              <div>
                <p className="text-[14px] font-bold text-white font-mono leading-none">SW</p>
                <p className="text-[8px] font-medium text-white/40 uppercase mt-1">Direction</p>
              </div>
              <div>
                <p className="text-[14px] font-bold text-white font-mono leading-none">7.66</p>
                <p className="text-[8px] font-medium text-white/40 uppercase mt-1">Speed (km/s)</p>
              </div>
            </div>

            {/* View ISS Details */}
            <div className="mt-3 flex justify-between items-center">
              <a
                href="/explore?tab=iss"
                className="text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-wider"
              >
                VIEW ISS DETAILS
              </a>
              <ArrowRight className="h-3 w-3 text-blue-400 animate-pulse" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
