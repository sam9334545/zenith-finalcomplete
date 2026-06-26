"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

/* ── Planet data with orbital / visual parameters ──────────────────────── */
const planets = [
  {
    name: "Mercury",
    radius: 8,
    orbitRadius: 80,
    speed: 0.015,
    colors: ["#b0b0b0", "#7a7a7a", "#4a4a4a"],
    desc: "Smallest planet, closest to Sun",
    distance: "57.9M km",
  },
  {
    name: "Venus",
    radius: 12,
    orbitRadius: 120,
    speed: 0.011,
    colors: ["#f5d08a", "#d4a53a", "#8c6514"],
    desc: "Hottest planet, thick atmosphere",
    distance: "108.2M km",
  },
  {
    name: "Earth",
    radius: 13,
    orbitRadius: 165,
    speed: 0.009,
    colors: ["#60a5fa", "#2563eb", "#1e3a8a"],
    desc: "Our home world",
    distance: "149.6M km",
    hasClouds: true,
  },
  {
    name: "Mars",
    radius: 10,
    orbitRadius: 210,
    speed: 0.007,
    colors: ["#f87171", "#dc2626", "#7f1d1d"],
    desc: "The Red Planet",
    distance: "227.9M km",
  },
  {
    name: "Jupiter",
    radius: 24,
    orbitRadius: 280,
    speed: 0.004,
    colors: ["#f59e0b", "#d97706", "#78350f"],
    desc: "Largest planet, Great Red Spot",
    distance: "778.5M km",
    hasStripes: true,
  },
  {
    name: "Saturn",
    radius: 20,
    orbitRadius: 350,
    speed: 0.003,
    colors: ["#fef08a", "#eab308", "#854d0e"],
    desc: "Famous ringed gas giant",
    distance: "1.43B km",
    hasRings: true,
  },
  {
    name: "Uranus",
    radius: 16,
    orbitRadius: 410,
    speed: 0.002,
    colors: ["#a5f3fc", "#0891b2", "#155e75"],
    desc: "Ice giant, tilted axis",
    distance: "2.87B km",
  },
  {
    name: "Neptune",
    radius: 15,
    orbitRadius: 460,
    speed: 0.0015,
    colors: ["#38bdf8", "#0284c7", "#1e3a8a"],
    desc: "Farthest major planet, deep blue",
    distance: "4.5B km",
  },
];

/* ── Animated Solar System canvas ──────────────────────────────────────── */

function SolarSystemCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let time = 0;

    /* Stars background (generated once) */
    const starsCanvas = document.createElement("canvas");
    const starsCtx = starsCanvas.getContext("2d")!;
    let starsReady = false;

    function genStars(w: number, h: number) {
      starsCanvas.width = w;
      starsCanvas.height = h;
      starsCtx.fillStyle = "#020617";
      starsCtx.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const s = Math.random() * 1.2 + 0.3;
        const a = 0.15 + Math.random() * 0.6;
        starsCtx.fillStyle = `rgba(255,255,255,${a})`;
        starsCtx.beginPath();
        starsCtx.arc(x, y, s, 0, Math.PI * 2);
        starsCtx.fill();
      }
      starsReady = true;
    }

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx!.scale(dpr, dpr);
      genStars(r.width, r.height);
    }

    resize();
    window.addEventListener("resize", resize);

    function drawPlanet(
      cx: number,
      cy: number,
      r: number,
      colors: string[],
      opts?: { hasStripes?: boolean; hasRings?: boolean; hasClouds?: boolean }
    ) {
      if (!ctx) return;

      /* Radial gradient body */
      const grad = ctx.createRadialGradient(
        cx - r * 0.3,
        cy - r * 0.3,
        r * 0.05,
        cx,
        cy,
        r
      );
      grad.addColorStop(0, colors[0] ?? "#ffffff");
      grad.addColorStop(0.55, colors[1] ?? "#888888");
      grad.addColorStop(1, colors[2] ?? "#000000");

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      /* Jupiter stripes */
      if (opts?.hasStripes) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalAlpha = 0.2;
        for (let i = -3; i <= 3; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#fef08a" : "#fed7aa";
          ctx.fillRect(cx - r, cy + i * (r / 4) - 1, r * 2, 3);
        }
        /* Great Red Spot */
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.3, cy + r * 0.15, r * 0.2, r * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* Saturn rings */
      if (opts?.hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(0.22);
        ctx.strokeStyle = "rgba(234,179,8,0.5)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.8, r * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(253,224,71,0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.55, r * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      /* Earth clouds */
      if (opts?.hasClouds) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.3, cy - r * 0.2, r * 0.5, r * 0.15, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.2, cy + r * 0.3, r * 0.4, r * 0.12, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* Specular highlight */
      ctx.save();
      ctx.globalAlpha = 0.25;
      const specGrad = ctx.createRadialGradient(
        cx - r * 0.3,
        cy - r * 0.35,
        r * 0.05,
        cx - r * 0.3,
        cy - r * 0.35,
        r * 0.6
      );
      specGrad.addColorStop(0, "rgba(255,255,255,0.7)");
      specGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      if (!canvas || !ctx) return;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;

      ctx.clearRect(0, 0, w, h);
      if (starsReady) ctx.drawImage(starsCanvas, 0, 0);

      time += 0.006;

      /* Sun in the center */
      const sunX = w / 2;
      const sunY = h / 2;

      /* Sun glow */
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 60);
      sunGlow.addColorStop(0, "#fffbeb");
      sunGlow.addColorStop(0.2, "#fef08a");
      sunGlow.addColorStop(0.5, "rgba(245,158,11,0.4)");
      sunGlow.addColorStop(0.8, "rgba(234,88,12,0.1)");
      sunGlow.addColorStop(1, "rgba(234,88,12,0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
      ctx.fill();

      /* Sun body */
      const sunBody = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 28);
      sunBody.addColorStop(0, "#fffbeb");
      sunBody.addColorStop(0.4, "#fef08a");
      sunBody.addColorStop(0.7, "#f59e0b");
      sunBody.addColorStop(1, "#ea580c");
      ctx.fillStyle = sunBody;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
      ctx.fill();

      /* Calculate dynamic scaling factor to fit orbits inside container with clearance */
      const clearance = 32; // minimum boundary clearance
      const maxOrbitR = 460; // Neptune orbit radius
      const planetMargin = 25; // max planet radius + label height

      const scaleLimitX = (w / 2 - clearance - planetMargin) / maxOrbitR;
      const scaleLimitY = (h / 2 - clearance - planetMargin) / (maxOrbitR * 0.35);
      const scale = Math.min(scaleLimitX, scaleLimitY);

      /* Draw each planet with its orbit */
      planets.forEach((p) => {
        const angle = time * p.speed * 60;
        const orbitR = p.orbitRadius * scale;
        const px = sunX + orbitR * Math.cos(angle);
        const py = sunY + orbitR * Math.sin(angle) * 0.35; // Flatten for perspective

        /* Orbit path */
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.ellipse(sunX, sunY, orbitR, orbitR * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        /* Planet */
        const scaledR = Math.max(p.radius * scale, 4);
        drawPlanet(px, py, scaledR, p.colors, {
          hasStripes: p.hasStripes,
          hasRings: p.hasRings,
          hasClouds: p.hasClouds,
        });

        /* Label */
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.name, px, py + scaledR + 12);
      });

      animId = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ background: "transparent" }}
    />
  );
}

/* ── Section component ─────────────────────────────────────────────────── */

export function SolarSystemShowcase() {
  return (
    <section
      id="solar-system"
      className="relative bg-[#020617] py-24 overflow-hidden border-t border-white/[0.04]"
    >
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/3 w-[500px] h-[500px] bg-blue-500/2 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-16 items-center">
          {/* Left Column: Info (40%) */}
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
                SOLAR SYSTEM EXPLORER
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-white">
              Travel Beyond Earth
            </h2>

            <p className="mt-6 text-sm leading-relaxed text-white/50">
              Explore the Solar System in stunning 3D. Zoom, rotate and learn
              about planets, moons, missions and their real-time data.
            </p>

            {/* Planet quick-facts */}
            <div className="mt-8 grid grid-cols-2 gap-2">
              {planets.slice(0, 4).map((p) => (
                <div
                  key={p.name}
                  className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                >
                  <p className="text-[9px] font-bold text-white/80 uppercase tracking-wider">
                    {p.name}
                  </p>
                  <p className="text-[8px] text-white/40 mt-0.5">
                    {p.distance}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <a
                href="/solar-system"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30"
              >
                EXPLORE SOLAR SYSTEM
              </a>
            </div>
          </motion.div>

          {/* Right Column: Animated Solar System (60%) */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-6 relative"
          >
            <div className="w-full h-[380px] lg:h-[450px] rounded-2xl border border-white/[0.06] bg-slate-950/40 overflow-hidden p-6 md:p-8 lg:p-12">
              <SolarSystemCanvas />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
