"use client";

/**
 * components/astronomy/ZenithScoreRadar.tsx — V2.0
 *
 * SVG radar/spider chart showing all 11 Zenith Score components.
 * Animated fill with cosmic gradient, hover tooltips per component.
 */

import React, { useState } from "react";
import { motion } from "framer-motion";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export interface RadarComponent {
  key: string;
  label: string;
  value: number;   // 0-100 normalized
  maxValue: number;
  color: string;
}

interface ZenithScoreRadarProps {
  components: RadarComponent[];
  size?: number;
}

/* ─── Math helpers ───────────────────────────────────────────────────────── */

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleRad: number
): [number, number] {
  return [cx + r * Math.cos(angleRad), cy + r * Math.sin(angleRad)];
}

function buildPolygonPoints(
  cx: number,
  cy: number,
  maxR: number,
  values: number[],
  startAngle = -Math.PI / 2
): string {
  const n = values.length;
  return values
    .map((v, i) => {
      const angle = startAngle + (i * 2 * Math.PI) / n;
      const r = (v / 100) * maxR;
      const [x, y] = polarToCartesian(cx, cy, r, angle);
      return `${x},${y}`;
    })
    .join(" ");
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function ZenithScoreRadar({ components, size = 220 }: ZenithScoreRadarProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 28;
  const n = components.length;
  const startAngle = -Math.PI / 2;

  const gridLevels = [20, 40, 60, 80, 100];
  const values = components.map((c) => (c.value / c.maxValue) * 100);

  const axisPoints = components.map((_, i) => {
    const angle = startAngle + (i * 2 * Math.PI) / n;
    const [x, y] = polarToCartesian(cx, cy, maxR, angle);
    const [lx, ly] = polarToCartesian(cx, cy, maxR + 16, angle);
    return { x, y, lx, ly, angle };
  });

  const dataPolygon = buildPolygonPoints(cx, cy, maxR, values, startAngle);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor="rgba(59,130,246,0.35)" />
            <stop offset="50%" stopColor="rgba(139,92,246,0.25)" />
            <stop offset="100%" stopColor="rgba(6,182,212,0.15)" />
          </radialGradient>
          <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor="rgba(59,130,246,0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        {/* Background glow */}
        <circle cx={cx} cy={cy} r={maxR} fill="url(#radarGlow)" />

        {/* Grid rings */}
        {gridLevels.map((level) => {
          const r = (level / 100) * maxR;
          const pts = Array.from({ length: n }, (_, i) => {
            const angle = startAngle + (i * 2 * Math.PI) / n;
            const [x, y] = polarToCartesian(cx, cy, r, angle);
            return `${x},${y}`;
          }).join(" ");
          return (
            <polygon
              key={level}
              points={pts}
              fill="none"
              stroke={level === 100 ? "rgba(59,130,246,0.3)" : "rgba(255,255,255,0.06)"}
              strokeWidth={level === 100 ? 1.5 : 0.75}
            />
          );
        })}

        {/* Axis lines */}
        {axisPoints.map(({ x, y }, i) => (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={x}  y2={y}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.75"
          />
        ))}

        {/* Data polygon — animated fill */}
        <motion.polygon
          points={dataPolygon}
          fill="url(#radarFill)"
          stroke="rgba(59,130,246,0.7)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          initial={{ opacity: 0, scale: 0.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Data dots */}
        {axisPoints.map(({ angle }, i) => {
          const r = (values[i]! / 100) * maxR;
          const [x, y] = polarToCartesian(cx, cy, r, angle);
          const comp = components[i]!;
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={hoveredIndex === i ? 5 : 3}
              fill={comp.color}
              stroke="rgba(10,10,31,0.8)"
              strokeWidth="1.5"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.07, duration: 0.4 }}
              style={{
                cursor: "pointer",
                filter: hoveredIndex === i ? `drop-shadow(0 0 8px ${comp.color})` : "none",
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          );
        })}

        {/* Axis labels */}
        {axisPoints.map(({ lx, ly, angle }, i) => {
          const comp = components[i]!;
          const isRight = Math.cos(angle) > 0.1;
          const isLeft  = Math.cos(angle) < -0.1;
          const textAnchor = isRight ? "start" : isLeft ? "end" : "middle";
          const isHovered = hoveredIndex === i;
          const shortLabel = comp.label.split(" ")[0] ?? comp.label;
          return (
            <text
              key={i}
              x={lx}
              y={ly}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              fontSize="7.5"
              fontFamily="var(--font-mono)"
              fontWeight={isHovered ? "700" : "500"}
              fill={isHovered ? comp.color : "rgba(180,181,204,0.7)"}
              style={{ transition: "fill 0.2s, font-weight 0.2s" }}
            >
              {shortLabel}
            </text>
          );
        })}

        {/* Radar sweep line */}
        <motion.line
          x1={cx} y1={cy}
          x2={cx} y2={cy - maxR}
          stroke="rgba(59,130,246,0.4)"
          strokeWidth="1"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
      </svg>

      {/* Hover tooltip */}
      {hoveredIndex !== null && (() => {
        const hComp = components[hoveredIndex];
        const hAxis = axisPoints[hoveredIndex];
        if (!hComp || !hAxis) return null;
        return (
          <div
            className="absolute pointer-events-none z-20 px-2.5 py-1.5 rounded-lg text-xs font-mono"
            style={{
              top: hAxis.y - 10,
              left: hAxis.x + 8,
              background: "rgba(10,10,31,0.95)",
              border: `1px solid ${hComp.color}40`,
              boxShadow: `0 0 12px ${hComp.color}30`,
              color: hComp.color,
              whiteSpace: "nowrap",
            }}
          >
            <div className="font-bold">{hComp.label}</div>
            <div className="text-stardust-400 text-[10px]">
              {hComp.value.toFixed(1)} / {hComp.maxValue} pts
            </div>
          </div>
        );
      })()}
    </div>
  );
}
