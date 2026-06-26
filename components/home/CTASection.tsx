"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Rocket } from "lucide-react";

export function CTASection() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative bg-[#020617] py-32 overflow-hidden border-t border-white/[0.04]">
      {/* Stars & Aurora Sky */}
      <div className="absolute inset-0 pointer-events-none">
        
        {/* Starry Night Overlay */}
        {mounted && (
          <div className="absolute inset-0 opacity-[0.25]">
            {Array.from({ length: 80 }).map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white animate-pulse"
                style={{
                  width: Math.random() * 1.5 + 0.5 + "px",
                  height: Math.random() * 1.5 + 0.5 + "px",
                  top: Math.random() * 100 + "%",
                  left: Math.random() * 100 + "%",
                  animationDuration: Math.random() * 4 + 2 + "s",
                  animationDelay: Math.random() * 2 + "s",
                }}
              />
            ))}
          </div>
        )}

        {/* Aurora Green/Blue Ribbon effect */}
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            background: `
              radial-gradient(ellipse 70% 30% at 50% 60%, rgba(16,185,129,0.2) 0%, transparent 60%),
              radial-gradient(ellipse 50% 40% at 30% 70%, rgba(6,182,212,0.15) 0%, transparent 70%),
              radial-gradient(ellipse 60% 35% at 70% 50%, rgba(59,130,246,0.1) 0%, transparent 60%)
            `,
            filter: "blur(60px)",
          }}
        />

        {/* Aurora Wavy Glowing Light Bands */}
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-emerald-500/10 via-cyan-500/5 to-transparent blur-[80px]" />
      </div>

      {/* Mountain Ridge Silhouette at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none z-10 opacity-[0.85] flex items-end">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          {/* Back mountains */}
          <path
            d="M0 120 L 0 80 L 120 95 L 260 70 L 420 90 L 600 55 L 780 85 L 940 60 L 1120 75 L 1280 50 L 1440 70 L 1440 120 Z"
            fill="#080c1d"
            opacity="0.5"
          />
          {/* Front mountains */}
          <path
            d="M0 120 L 0 95 L 180 80 L 320 98 L 520 75 L 680 95 L 860 65 L 1020 85 L 1200 68 L 1340 85 L 1440 75 L 1440 120 Z"
            fill="#030712"
          />
        </svg>
      </div>

      <div className="relative z-20 mx-auto max-w-[800px] px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex flex-col items-center"
        >
          {/* Headline */}
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white tracking-wide">
            The Universe Is Already Above You.
          </h2>

          {/* Subheadline */}
          <p className="mt-3 text-lg font-medium text-blue-400 tracking-wider">
            Start Exploring.
          </p>

          {/* CTA Launch Zenith Button */}
          <a
            href="/explore"
            className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-blue-600 hover:bg-blue-500 px-8 py-4 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-[0_0_30px_rgba(59,130,246,0.25)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)]"
          >
            Launch Zenith
            <Rocket className="h-4 w-4 animate-bounce" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
