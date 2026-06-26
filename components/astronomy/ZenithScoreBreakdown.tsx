"use client";

import { Radio, Satellite, Globe2, Stars, CloudSun } from "lucide-react";

interface ZenithScoreBreakdownProps {
  components: {
    issScore: number;
    satelliteScore: number;
    planetScore: number;
    constellationScore: number;
    weatherScore: number;
  };
}

export function ZenithScoreBreakdown({ components }: ZenithScoreBreakdownProps) {
  const breakdown = [
    {
      label: "ISS Visibility",
      score: components.issScore,
      icon: <Radio className="h-3.5 w-3.5" />,
      color: "from-aurora-500 to-aurora-600",
      textColor: "text-aurora-400",
      bgColor: "bg-aurora-500/10",
      barColor: "bg-aurora-500"
    },
    {
      label: "Satellite Density",
      score: components.satelliteScore,
      icon: <Satellite className="h-3.5 w-3.5" />,
      color: "from-pulsar-500 to-pulsar-600",
      textColor: "text-pulsar-400",
      bgColor: "bg-pulsar-500/10",
      barColor: "bg-pulsar-500"
    },
    {
      label: "Planet Visibility",
      score: components.planetScore,
      icon: <Globe2 className="h-3.5 w-3.5" />,
      color: "from-corona-500 to-corona-600",
      textColor: "text-corona-400",
      bgColor: "bg-corona-500/10",
      barColor: "bg-corona-500"
    },
    {
      label: "Constellation Quality",
      score: components.constellationScore,
      icon: <Stars className="h-3.5 w-3.5" />,
      color: "from-nebula-500 to-nebula-600",
      textColor: "text-nebula-400",
      bgColor: "bg-nebula-500/10",
      barColor: "bg-nebula-500"
    },
    {
      label: "Weather Conditions",
      score: components.weatherScore,
      icon: <CloudSun className="h-3.5 w-3.5" />,
      color: "from-flare-500 to-flare-600",
      textColor: "text-flare-400",
      bgColor: "bg-flare-500/10",
      barColor: "bg-flare-500"
    }
  ];

  return (
    <div className="space-y-3.5">
      {breakdown.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-white/8 bg-white/4 p-3 hover:bg-white/8 transition-colors duration-150"
        >
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${item.bgColor} ${item.textColor}`}>
                {item.icon}
              </div>
              <span className="text-xs font-semibold text-stardust-200">{item.label}</span>
            </div>
            <span className={`text-xs font-mono font-bold ${item.textColor}`}>{item.score}/100</span>
          </div>
          {/* Progress Bar Container */}
          <div className="h-1.5 w-full bg-void-850 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${item.barColor} transition-all duration-500`}
              style={{ width: `${item.score}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
