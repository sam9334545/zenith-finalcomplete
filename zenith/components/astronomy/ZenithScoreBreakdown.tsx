"use client";

/**
 * components/astronomy/ZenithScoreBreakdown.tsx — V2.0
 *
 * Premium animated progress bars for all Zenith Score components.
 * Glowing bars, entry animation, hover highlight.
 */

import { motion } from "framer-motion";
import { Radio, Satellite, Globe2, Stars, CloudSun, Moon, Flashlight, Wind, Zap, Sparkles, Eye } from "lucide-react";

interface ZenithScoreBreakdownProps {
  components: {
    issScore: number;
    satelliteScore: number;
    planetScore: number;
    constellationScore: number;
    weatherScore: number;
    moonScore?: number;
    lightPollutionScore?: number;
    atmosphericScore?: number;
    spaceWeatherScore?: number;
    meteorScore?: number;
  };
}

interface BreakdownItem {
  label: string;
  score: number;
  max: number;
  icon: React.ReactNode;
  color: string;
  glowColor: string;
  bgColor: string;
}

export function ZenithScoreBreakdown({ components }: ZenithScoreBreakdownProps) {
  const breakdown: BreakdownItem[] = [
    {
      label: "ISS Visibility",
      score: components.issScore,
      max: 15,
      icon: <Radio className="h-3 w-3" />,
      color: "#34d399",
      glowColor: "rgba(52,211,153,0.4)",
      bgColor: "rgba(52,211,153,0.1)",
    },
    {
      label: "Satellite Density",
      score: components.satelliteScore,
      max: 8,
      icon: <Satellite className="h-3 w-3" />,
      color: "#38bdf8",
      glowColor: "rgba(56,189,248,0.4)",
      bgColor: "rgba(56,189,248,0.1)",
    },
    {
      label: "Planet Visibility",
      score: components.planetScore,
      max: 15,
      icon: <Globe2 className="h-3 w-3" />,
      color: "#fbbf24",
      glowColor: "rgba(251,191,36,0.4)",
      bgColor: "rgba(251,191,36,0.1)",
    },
    {
      label: "Constellations",
      score: components.constellationScore,
      max: 8,
      icon: <Stars className="h-3 w-3" />,
      color: "#a78bfa",
      glowColor: "rgba(167,139,250,0.4)",
      bgColor: "rgba(167,139,250,0.1)",
    },
    {
      label: "Weather",
      score: components.weatherScore,
      max: 12,
      icon: <CloudSun className="h-3 w-3" />,
      color: "#60a5fa",
      glowColor: "rgba(96,165,250,0.4)",
      bgColor: "rgba(96,165,250,0.1)",
    },
    ...(components.moonScore !== undefined ? [{
      label: "Moon Conditions",
      score: components.moonScore,
      max: 10,
      icon: <Moon className="h-3 w-3" />,
      color: "#e2e8f0",
      glowColor: "rgba(226,232,240,0.3)",
      bgColor: "rgba(226,232,240,0.08)",
    }] : []),
    ...(components.lightPollutionScore !== undefined ? [{
      label: "Dark Sky",
      score: components.lightPollutionScore,
      max: 10,
      icon: <Eye className="h-3 w-3" />,
      color: "#818cf8",
      glowColor: "rgba(129,140,248,0.4)",
      bgColor: "rgba(129,140,248,0.1)",
    }] : []),
    ...(components.atmosphericScore !== undefined ? [{
      label: "Atmospheric",
      score: components.atmosphericScore,
      max: 8,
      icon: <Wind className="h-3 w-3" />,
      color: "#67e8f9",
      glowColor: "rgba(103,232,249,0.4)",
      bgColor: "rgba(103,232,249,0.1)",
    }] : []),
    ...(components.spaceWeatherScore !== undefined ? [{
      label: "Space Weather",
      score: components.spaceWeatherScore,
      max: 4,
      icon: <Zap className="h-3 w-3" />,
      color: "#f472b6",
      glowColor: "rgba(244,114,182,0.4)",
      bgColor: "rgba(244,114,182,0.1)",
    }] : []),
    ...(components.meteorScore !== undefined ? [{
      label: "Meteor Activity",
      score: components.meteorScore,
      max: 3,
      icon: <Sparkles className="h-3 w-3" />,
      color: "#fb923c",
      glowColor: "rgba(251,146,60,0.4)",
      bgColor: "rgba(251,146,60,0.1)",
    }] : []),
  ];

  return (
    <div className="space-y-2">
      {breakdown.map((item, i) => {
        const pct = Math.min(100, (item.score / item.max) * 100);
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: "easeOut" }}
            className="rounded-xl px-3 py-2.5 group transition-all duration-200"
            style={{
              background: "rgba(10,10,31,0.6)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
            whileHover={{
              background: "rgba(15,17,35,0.85)",
              borderColor: `${item.color}25`,
              boxShadow: `0 0 16px ${item.glowColor.replace("0.4", "0.15")}`,
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <div
                  className="p-1 rounded-md flex-shrink-0"
                  style={{ background: item.bgColor, color: item.color }}
                >
                  {item.icon}
                </div>
                <span className="text-xs font-medium text-stardust-300 group-hover:text-stardust-100 transition-colors">
                  {item.label}
                </span>
              </div>
              <span className="text-xs font-mono font-bold tabular-nums flex-shrink-0" style={{ color: item.color }}>
                {item.score.toFixed(1)}/{item.max}
              </span>
            </div>

            {/* Progress bar */}
            <div
              className="h-1 w-full rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ delay: 0.3 + i * 0.06, duration: 0.7, ease: "easeOut" }}
                style={{
                  background: `linear-gradient(90deg, ${item.color}80, ${item.color})`,
                  boxShadow: `0 0 6px ${item.glowColor}`,
                }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
