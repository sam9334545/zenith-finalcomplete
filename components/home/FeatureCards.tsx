"use client";

import { motion } from "framer-motion";

const features = [
  {
    id: "iss",
    title: "ISS TRACKING",
    description: "Track the International Space Station in real time. Never miss a pass.",
    link: "/explore?tab=iss",
    icon: (
      <svg className="w-14 h-14 text-blue-400" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="22" y="26" width="20" height="12" rx="2" strokeDasharray="3 1" />
        <path d="M12 32h40M32 12v40" />
        <rect x="6" y="16" width="6" height="32" rx="1" fill="rgba(59,130,246,0.1)" />
        <rect x="52" y="16" width="6" height="32" rx="1" fill="rgba(59,130,246,0.1)" />
        <path d="M12 20h4M12 28h4M12 36h4M12 44h4M48 20h4M48 28h4M48 36h4M48 44h4" />
      </svg>
    ),
  },
  {
    id: "satellites",
    title: "SATELLITE EXPLORER",
    description: "Monitor thousands of active satellites crossing your sky.",
    link: "/explore?tab=satellites",
    icon: (
      <svg className="w-14 h-14 text-purple-400" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="32" cy="32" r="8" />
        <path d="M32 8 A24 24 0 0 1 56 32" strokeDasharray="4 2" />
        <path d="M8 32 A24 24 0 0 1 32 56" strokeDasharray="4 2" />
        <rect x="42" y="14" width="8" height="4" transform="rotate(-45 42 14)" />
        <line x1="41" y1="21" x2="47" y2="15" />
        <path d="M38 24l2-2" />
      </svg>
    ),
  },
  {
    id: "planets",
    title: "PLANET EXPLORER",
    description: "Visualize planetary positions, brightness and visibility.",
    link: "/explore?tab=planets",
    icon: (
      <svg className="w-14 h-14 text-amber-500" viewBox="0 0 64 64" fill="none">
        <defs>
          <radialGradient id="jupiter-grad" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="40%" stopColor="#d97706" />
            <stop offset="85%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#451a03" />
          </radialGradient>
        </defs>
        <circle cx="30" cy="30" r="16" fill="url(#jupiter-grad)" />
        <path d="M15 24c5-1 15-2 25-1 4 0 7 1 9 1" stroke="#fef08a" strokeWidth="1" strokeOpacity="0.4" fill="none" />
        <path d="M14 34c8 2 20 1 29-1 3-1 6-1 7-1" stroke="#fed7aa" strokeWidth="1" strokeOpacity="0.5" fill="none" />
        <circle cx="50" cy="38" r="3" fill="#9ca3af" />
      </svg>
    ),
  },
  {
    id: "constellations",
    title: "CONSTELLATION ENGINE",
    description: "Discover constellations visible from any location at any time.",
    link: "/explore?tab=events",
    icon: (
      <svg className="w-14 h-14 text-emerald-400" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="16" cy="20" r="2.5" fill="currentColor" />
        <circle cx="36" cy="14" r="2.5" fill="currentColor" />
        <circle cx="48" cy="28" r="2" fill="currentColor" />
        <circle cx="30" cy="38" r="2.5" fill="currentColor" />
        <circle cx="44" cy="48" r="2" fill="currentColor" />
        <circle cx="18" cy="46" r="2" fill="currentColor" />
        <line x1="16" y1="20" x2="36" y2="14" />
        <line x1="36" y1="14" x2="48" y2="28" />
        <line x1="48" y1="28" x2="30" y2="38" />
        <line x1="30" y1="38" x2="44" y2="48" />
        <line x1="30" y1="38" x2="18" y2="46" />
        <line x1="16" y1="20" x2="18" y2="46" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    id: "score",
    title: "ZENITH SCORE",
    description: "Real-time observation quality score based on 11+ factors.",
    link: "/explore?tab=score",
    icon: (
      <div className="relative w-14 h-14 flex items-center justify-center font-mono">
        <svg className="w-14 h-14 transform -rotate-90" viewBox="0 0 36 36">
          <path
            className="text-white/10"
            strokeWidth="2.5"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="text-blue-500"
            strokeDasharray="85, 100"
            strokeWidth="2.5"
            strokeLinecap="round"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-xs font-bold text-white leading-none">85</span>
          <span className="text-[6px] text-white/40 leading-none">/100</span>
        </div>
      </div>
    ),
  },
  {
    id: "deepspace",
    title: "DEEP SPACE MISSIONS",
    description: "Track Voyager, JWST, Artemis and more in deep space.",
    link: "/explore?tab=events",
    icon: (
      <svg className="w-14 h-14 text-indigo-400" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="28" cy="28" r="7" />
        <path d="M28 21 L28 10 M28 35 L28 45" />
        <path d="M21 28 L10 28 M35 28 L48 28" />
        <path d="M42 16 C48 22 48 34 42 40" strokeWidth="2" />
        <path d="M12 12l2 2m0-2l-2 2" strokeWidth="1" />
        <path d="M50 50l2 2m0-2l-2 2" strokeWidth="1" />
      </svg>
    ),
  },
];

interface FeatureCardsProps {
  onCardClick?: (id: string) => void;
}

export function FeatureCards({ onCardClick }: FeatureCardsProps) {
  return (
    <section className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/3 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-14 text-center"
        >
          <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.3em] text-blue-400">
            EXPLORE THE UNIVERSE WITH ZENITH
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 xl:gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -6, borderColor: "rgba(59, 130, 246, 0.25)", boxShadow: "0 10px 30px -10px rgba(59, 130, 246, 0.15)" }}
              onClick={() => onCardClick && onCardClick(feature.id)}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.05] bg-slate-950/40 backdrop-blur-md p-6 transition-all duration-300 min-h-[250px] cursor-pointer"
            >
              <div>
                <div className="mb-6 flex justify-start items-center h-16">
                  {feature.icon}
                </div>

                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-white">
                  {feature.title}
                </h3>
                <p className="text-[11px] leading-relaxed text-white/50">
                  {feature.description}
                </p>
              </div>

              <div className="mt-6">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onCardClick) {
                      onCardClick(feature.id);
                    } else {
                      window.location.href = feature.link;
                    }
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Explore
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
